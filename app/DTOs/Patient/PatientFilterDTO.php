<?php

namespace App\DTOs\Patient;

use App\Enums\BloodGroup;
use Illuminate\Http\Request;

final readonly class PatientFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?BloodGroup $bloodGroup = null,
        public string $orderBy = 'created_at',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            bloodGroup: $request->filled('blood_group')
                ? BloodGroup::tryFrom((string) $request->input('blood_group'))
                : null,
            orderBy: (string) $request->input('order_by', 'created_at'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }
}
