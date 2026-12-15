<?php

namespace App\Services\Clinical;

use App\DTOs\Clinical\PrescriptionDTO;
use App\DTOs\Clinical\PrescriptionFilterDTO;
use App\DTOs\Clinical\PrescriptionItemDTO;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Enums\PrescriptionStatus;
use App\Models\Prescription;
use App\Repositories\Contracts\MedicineRepositoryInterface;
use App\Repositories\Contracts\PrescriptionRepositoryInterface;
use App\Services\Audit\AuditLogService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class PrescriptionService
{
    public function __construct(
        protected PrescriptionRepositoryInterface $prescriptions,
        protected MedicineRepositoryInterface $medicines,
        protected AuditLogService $audit,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Prescription>
     */
    public function paginate(PrescriptionFilterDTO $filters): LengthAwarePaginator
    {
        return $this->prescriptions->paginate($filters, $filters->perPage, [
            'consultation.appointment.patient',
            'consultation.appointment.doctor.user',
            'items.medicine',
            'items.medicationSchedules.times',
        ]);
    }

    /**
     * @return Collection<int, Prescription>
     */
    public function listForSelect(): Collection
    {
        return $this->prescriptions->listForSelect();
    }

    public function create(PrescriptionDTO $dto): Prescription
    {
        return DB::transaction(function () use ($dto): Prescription {
            $data = $dto->toArray();
            $data['prescription_no'] ??= $this->prescriptions->nextPrescriptionNumber();

            if ($dto->status === PrescriptionStatus::SHARED && $data['shared_at'] === null) {
                $data['shared_at'] = now();
            }

            $prescription = $this->prescriptions->create($data);
            $this->prescriptions->createItems($prescription, $this->mapItems($dto->items));

            if ($dto->status === PrescriptionStatus::ISSUED) {
                $this->audit->record(
                    AuditEvent::PRESCRIPTION_ISSUED,
                    $prescription,
                    ['prescription_no' => $prescription->prescription_no],
                    actor: auth()->user(),
                    channel: AuditLogName::DOMAIN,
                );
            }

            return $prescription->load(['consultation.appointment.patient', 'consultation.appointment.doctor.user', 'items.medicine']);
        });
    }

    public function update(Prescription $prescription, PrescriptionDTO $dto): Prescription
    {
        return DB::transaction(function () use ($prescription, $dto): Prescription {
            $previousStatus = $prescription->status;
            $data = $dto->toArray();

            if (! array_key_exists('prescription_no', $data)) {
                $data['prescription_no'] = $prescription->prescription_no;
            }

            if ($dto->status === PrescriptionStatus::SHARED && $data['shared_at'] === null && $prescription->shared_at === null) {
                $data['shared_at'] = now();
            }

            $updated = $this->prescriptions->update($prescription, $data);

            $this->prescriptions->deleteItems($updated);
            $this->prescriptions->createItems($updated, $this->mapItems($dto->items));

            if ($previousStatus !== $updated->status && $updated->status === PrescriptionStatus::ISSUED) {
                $this->audit->record(
                    AuditEvent::PRESCRIPTION_ISSUED,
                    $updated,
                    ['prescription_no' => $updated->prescription_no],
                    actor: auth()->user(),
                    channel: AuditLogName::DOMAIN,
                );
            } elseif ($previousStatus !== $updated->status && $updated->status === PrescriptionStatus::SHARED) {
                $this->audit->record(
                    AuditEvent::PRESCRIPTION_SHARED,
                    $updated,
                    ['prescription_no' => $updated->prescription_no],
                    actor: auth()->user(),
                    channel: AuditLogName::DOMAIN,
                );
            }

            return $updated->load(['consultation.appointment.patient', 'consultation.appointment.doctor.user', 'items.medicine']);
        });
    }

    public function delete(Prescription $prescription): bool
    {
        return DB::transaction(function () use ($prescription): bool {
            $this->prescriptions->deleteItems($prescription);

            return $this->prescriptions->delete($prescription);
        });
    }

    /**
     * @param  array<int, PrescriptionItemDTO>  $items
     * @return array<int, array<string, mixed>>
     */
    private function mapItems(array $items): array
    {
        return array_map(function (PrescriptionItemDTO $item): array {
            $payload = $item->toArray();

            if ($item->medicineId !== null) {
                $medicine = $this->medicines->findById($item->medicineId);
                if ($medicine !== null) {
                    $payload['medicine_name'] = $payload['medicine_name'] !== '' ? $payload['medicine_name'] : $medicine->name;
                    $payload['information_url'] ??= $medicine->information_url;
                }
            }

            return $payload;
        }, $items);
    }
}
