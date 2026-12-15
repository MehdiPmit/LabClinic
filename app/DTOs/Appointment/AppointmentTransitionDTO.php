<?php

namespace App\DTOs\Appointment;

use App\Enums\AppointmentStatus;
use Illuminate\Foundation\Http\FormRequest;

final readonly class AppointmentTransitionDTO
{
    public function __construct(
        public AppointmentStatus $status,
        public ?int $newSlotId = null,
        public ?int $queueNo = null,
        public ?string $reason = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            status: AppointmentStatus::from((string) $data['status']),
            newSlotId: isset($data['new_slot_id']) && $data['new_slot_id'] !== '' ? (int) $data['new_slot_id'] : null,
            queueNo: isset($data['queue_no']) && $data['queue_no'] !== '' ? (int) $data['queue_no'] : null,
            reason: isset($data['reason']) && $data['reason'] !== '' ? (string) $data['reason'] : null,
        );
    }
}
