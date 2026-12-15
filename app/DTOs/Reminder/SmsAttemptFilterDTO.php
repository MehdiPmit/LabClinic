<?php

namespace App\DTOs\Reminder;

use App\Enums\SmsAttemptStatus;
use Illuminate\Http\Request;

final readonly class SmsAttemptFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $reminderId = null,
        public ?SmsAttemptStatus $status = null,
        public string $orderBy = 'attempted_at',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('sms_search')->toString() ?: ($request->string('search')->toString() ?: null),
            reminderId: $request->filled('reminder_id') ? $request->integer('reminder_id') : null,
            status: $request->filled('sms_status') ? SmsAttemptStatus::tryFrom((string) $request->input('sms_status')) : null,
            orderBy: (string) $request->input('sms_order_by', 'attempted_at'),
            orderDirection: (string) $request->input('sms_order_direction', 'desc'),
            perPage: max(1, min($request->integer('sms_per_page', 15), 100)),
        );
    }
}
