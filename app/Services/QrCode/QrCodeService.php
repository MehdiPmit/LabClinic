<?php

namespace App\Services\QrCode;

use App\DTOs\QrCode\QrCodeDTO;
use App\DTOs\QrCode\QrCodeFilterDTO;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Models\Prescription;
use App\Models\QrCode as QrCodeModel;
use App\Repositories\Contracts\PrescriptionRepositoryInterface;
use App\Repositories\Contracts\QrCodeRepositoryInterface;
use App\Services\Audit\AuditLogService;
use chillerlan\QRCode\Output\QRGdImagePNG;
use chillerlan\QRCode\Output\QRMarkupSVG;
use chillerlan\QRCode\QRCode as QrGenerator;
use chillerlan\QRCode\QROptions;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class QrCodeService
{
    public function __construct(
        protected QrCodeRepositoryInterface $qrCodes,
        protected PrescriptionRepositoryInterface $prescriptions,
        protected AuditLogService $audit,
    ) {}

    /**
     * @return LengthAwarePaginator<int, QrCodeModel>
     */
    public function paginate(QrCodeFilterDTO $filters): LengthAwarePaginator
    {
        return $this->qrCodes->paginate($filters, $filters->perPage, [
            'patient',
            'prescription.consultation.appointment.patient',
        ]);
    }

    /**
     * @return array{qrCode: QrCodeModel, token: string, verificationUrl: string, svgDataUri: string, pngDataUri: string}
     */
    public function issue(QrCodeDTO $dto): array
    {
        return DB::transaction(function () use ($dto): array {
            if ($dto->patientId === null && $dto->prescriptionId === null) {
                throw ValidationException::withMessages([
                    'patient_id' => __('Select a patient or prescription for the QR code.'),
                ]);
            }

            $patientId = $dto->patientId;
            if ($patientId === null) {
                $prescription = $this->prescriptions->findById($dto->prescriptionId, ['consultation.appointment']);
                $patientId = $prescription?->consultation?->appointment?->patient_id;
            }

            $plainToken = Str::random(40);
            $qrCode = $this->qrCodes->create([
                'patient_id' => $patientId,
                'prescription_id' => $dto->prescriptionId,
                'token_hash' => hash('sha256', $plainToken),
                'expires_at' => $dto->expiresAt,
                'revoked_at' => null,
            ]);

            $this->audit->record(
                AuditEvent::QR_CODE_ISSUED,
                $qrCode,
                [
                    'patient_id' => $qrCode->patient_id,
                    'prescription_id' => $qrCode->prescription_id,
                    'expires_at' => $qrCode->expires_at?->toIso8601String(),
                ],
                actor: auth()->user(),
                channel: AuditLogName::DOMAIN,
            );

            $qrCode->load(['patient', 'prescription.consultation.appointment.patient']);
            $verificationUrl = route('qr-codes.verify', ['token' => $plainToken]);

            return [
                'qrCode' => $qrCode,
                'token' => $plainToken,
                'verificationUrl' => $verificationUrl,
                'svgDataUri' => $this->renderSvgDataUri($verificationUrl),
                'pngDataUri' => $this->renderPngDataUri($verificationUrl),
            ];
        });
    }

    /**
     * @return array{qrCode: QrCodeModel, token: string, verificationUrl: string, svgDataUri: string, pngDataUri: string}
     */
    public function issueForPrescription(Prescription $prescription): array
    {
        $prescription->loadMissing('consultation.appointment');

        return $this->issue(new QrCodeDTO(
            patientId: $prescription->consultation->appointment->patient_id,
            prescriptionId: $prescription->id,
            expiresAt: now()->addDays(180)->toDateTimeString(),
        ));
    }

    public function revoke(QrCodeModel $qrCode): QrCodeModel
    {
        return DB::transaction(function () use ($qrCode): QrCodeModel {
            $updated = $this->qrCodes->update($qrCode, ['revoked_at' => now()]);

            $this->audit->record(
                AuditEvent::QR_CODE_REVOKED,
                $updated,
                [
                    'patient_id' => $updated->patient_id,
                    'prescription_id' => $updated->prescription_id,
                ],
                actor: auth()->user(),
                channel: AuditLogName::DOMAIN,
            );

            return $updated->load(['patient', 'prescription']);
        });
    }

    public function delete(QrCodeModel $qrCode): bool
    {
        return DB::transaction(fn (): bool => $this->qrCodes->delete($qrCode));
    }

    /**
     * @return array{status: 'valid'|'revoked'|'expired'|'not_found', qrCode: QrCodeModel|null}
     */
    public function verifyToken(string $plainToken): array
    {
        $qrCode = $this->qrCodes->findByTokenHash(hash('sha256', $plainToken), [
            'patient',
            'prescription.consultation.appointment.patient',
            'prescription.consultation.appointment.doctor.user',
            'prescription.consultation.appointment.doctor.department',
            'prescription.items',
        ]);

        if ($qrCode === null) {
            return ['status' => 'not_found', 'qrCode' => null];
        }

        if ($qrCode->isRevoked()) {
            return ['status' => 'revoked', 'qrCode' => $qrCode];
        }

        if ($qrCode->isExpired()) {
            return ['status' => 'expired', 'qrCode' => $qrCode];
        }

        return ['status' => 'valid', 'qrCode' => $qrCode];
    }

    public function renderSvgDataUri(string $payload): string
    {
        $options = new QROptions([
            'outputInterface' => QRMarkupSVG::class,
            'outputBase64' => true,
            'scale' => 6,
            'addQuietzone' => true,
        ]);

        /** @var string $rendered */
        $rendered = (new QrGenerator($options))->render($payload);

        return $rendered;
    }

    public function renderPngDataUri(string $payload): string
    {
        $options = new QROptions([
            'outputInterface' => QRGdImagePNG::class,
            'outputBase64' => true,
            'scale' => 6,
            'addQuietzone' => true,
        ]);

        /** @var string $rendered */
        $rendered = (new QrGenerator($options))->render($payload);

        return $rendered;
    }
}
