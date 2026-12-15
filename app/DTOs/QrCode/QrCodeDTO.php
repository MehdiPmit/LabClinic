<?php

namespace App\DTOs\QrCode;

use Illuminate\Foundation\Http\FormRequest;

final readonly class QrCodeDTO
{
    public function __construct(
        public ?int $patientId = null,
        public ?int $prescriptionId = null,
        public ?string $expiresAt = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            patientId: isset($data['patient_id']) && $data['patient_id'] !== '' ? (int) $data['patient_id'] : null,
            prescriptionId: isset($data['prescription_id']) && $data['prescription_id'] !== '' ? (int) $data['prescription_id'] : null,
            expiresAt: isset($data['expires_at']) && $data['expires_at'] !== '' ? (string) $data['expires_at'] : null,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'patient_id' => $this->patientId,
            'prescription_id' => $this->prescriptionId,
            'expires_at' => $this->expiresAt,
        ];
    }
}
