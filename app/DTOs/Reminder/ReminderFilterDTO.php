<?php

namespace App\DTOs\Reminder;

use App\Enums\ReminderKind;
use App\Enums\ReminderStatus;
use Illuminate\Http\Request;

final readonly class ReminderFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $patientId = null,
        public ?ReminderKind $kind = null,
        public ?ReminderStatus $status = null,
        public string $orderBy = 'send_at',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            patientId: $request->filled('patient_id') ? $request->integer('patient_id') : null,
            kind: $request->filled('kind') ? ReminderKind::tryFrom((string) $request->input('kind')) : null,
            status: $request->filled('status') ? ReminderStatus::tryFrom((string) $request->input('status')) : null,
            orderBy: (string) $request->input('order_by', 'send_at'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }
}
