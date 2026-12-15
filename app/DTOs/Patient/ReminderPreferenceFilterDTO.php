<?php

namespace App\DTOs\Patient;

use Illuminate\Http\Request;

final readonly class ReminderPreferenceFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $patientId = null,
        public string $orderBy = 'updated_at',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        $search = trim($request->string('search')->toString());

        return new self(
            search: $search !== '' ? $search : null,
            patientId: $request->filled('patient_id') ? $request->integer('patient_id') : null,
            orderBy: (string) $request->input('order_by', 'updated_at'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }
}
