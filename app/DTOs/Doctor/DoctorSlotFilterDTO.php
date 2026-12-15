<?php

namespace App\DTOs\Doctor;

use App\Enums\DoctorSlotStatus;
use Illuminate\Http\Request;

final readonly class DoctorSlotFilterDTO
{
    public function __construct(
        public ?int $doctorId = null,
        public ?DoctorSlotStatus $status = null,
        public ?string $fromDate = null,
        public ?string $toDate = null,
        public string $orderBy = 'starts_at',
        public string $orderDirection = 'asc',
        public int $perPage = 20,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            doctorId: $request->filled('doctor_id') ? $request->integer('doctor_id') : null,
            status: $request->filled('status')
                ? DoctorSlotStatus::tryFrom((string) $request->input('status'))
                : null,
            fromDate: $request->string('from_date')->toString() ?: null,
            toDate: $request->string('to_date')->toString() ?: null,
            orderBy: (string) $request->input('order_by', 'starts_at'),
            orderDirection: (string) $request->input('order_direction', 'asc'),
            perPage: max(1, min($request->integer('per_page', 20), 100)),
        );
    }
}
