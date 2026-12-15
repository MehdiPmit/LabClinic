<?php

namespace App\DTOs\Reminder;

use App\Enums\ReminderKind;
use App\Enums\ReminderStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

final readonly class ReminderDTO
{
    public function __construct(
        public int $patientId,
        public ReminderKind $kind,
        public string $sendAt,
        public ReminderStatus $status = ReminderStatus::PENDING,
        public ?int $appointmentId = null,
        public ?int $followUpId = null,
        public ?int $medicationTimeId = null,
        public ?string $dedupeKey = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            patientId: (int) $data['patient_id'],
            kind: ReminderKind::from((string) $data['kind']),
            sendAt: (string) $data['send_at'],
            status: isset($data['status']) && $data['status'] !== ''
                ? ReminderStatus::from((string) $data['status'])
                : ReminderStatus::PENDING,
            appointmentId: isset($data['appointment_id']) && $data['appointment_id'] !== '' ? (int) $data['appointment_id'] : null,
            followUpId: isset($data['follow_up_id']) && $data['follow_up_id'] !== '' ? (int) $data['follow_up_id'] : null,
            medicationTimeId: isset($data['medication_time_id']) && $data['medication_time_id'] !== '' ? (int) $data['medication_time_id'] : null,
            dedupeKey: isset($data['dedupe_key']) && $data['dedupe_key'] !== '' ? (string) $data['dedupe_key'] : null,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        $attributes = [
            'patient_id' => $this->patientId,
            'appointment_id' => $this->appointmentId,
            'follow_up_id' => $this->followUpId,
            'medication_time_id' => $this->medicationTimeId,
            'kind' => $this->kind->value,
            'send_at' => $this->sendAt,
            'status' => $this->status->value,
        ];

        $attributes['dedupe_key'] = $this->dedupeKey ?? 'manual:'.$this->kind->value.':'.$this->patientId.':'.Str::uuid()->toString();

        return $attributes;
    }
}
