<?php

namespace App\DTOs\Clinical;

use App\Enums\MedicationScheduleStatus;
use Illuminate\Http\Request;

final readonly class MedicationScheduleFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $prescriptionItemId = null,
        public ?MedicationScheduleStatus $status = null,
        public string $orderBy = 'start_date',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            prescriptionItemId: $request->filled('prescription_item_id') ? $request->integer('prescription_item_id') : null,
            status: $request->filled('status')
                ? MedicationScheduleStatus::tryFrom((string) $request->input('status'))
                : null,
            orderBy: (string) $request->input('order_by', 'start_date'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }
}
