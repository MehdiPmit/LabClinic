<?php

namespace App\DTOs\Appointment;

use App\Enums\AppointmentStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;

final readonly class AppointmentDTO
{
    public function __construct(
        public int $patientId,
        public int $doctorId,
        public string $requestedAt,
        public ?int $slotId = null,
        public AppointmentStatus $status = AppointmentStatus::REQUESTED,
        public ?string $bookedFee = null,
        public ?string $reason = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        /** @var string $timezone */
        $timezone = config('app.timezone', 'UTC');

        return new self(
            patientId: (int) $data['patient_id'],
            doctorId: (int) $data['doctor_id'],
            requestedAt: Carbon::parse((string) $data['requested_at'])->timezone($timezone)->format('Y-m-d H:i:s'),
            slotId: isset($data['slot_id']) && $data['slot_id'] !== '' ? (int) $data['slot_id'] : null,
            status: isset($data['status']) && $data['status'] !== ''
                ? AppointmentStatus::from((string) $data['status'])
                : AppointmentStatus::REQUESTED,
            bookedFee: isset($data['booked_fee']) && $data['booked_fee'] !== ''
                ? number_format((float) $data['booked_fee'], 2, '.', '')
                : null,
            reason: isset($data['reason']) && $data['reason'] !== '' ? (string) $data['reason'] : null,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'patient_id' => $this->patientId,
            'doctor_id' => $this->doctorId,
            'slot_id' => $this->slotId,
            'status' => $this->status->value,
            'requested_at' => $this->requestedAt,
            'booked_fee' => $this->bookedFee,
        ];
    }
}
