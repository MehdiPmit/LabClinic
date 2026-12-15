<?php

namespace App\DTOs\Doctor;

use App\Enums\DoctorStatus;
use Illuminate\Http\Request;

final readonly class DoctorFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $departmentId = null,
        public ?DoctorStatus $status = null,
        public string $orderBy = 'created_at',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            departmentId: $request->filled('department_id') ? $request->integer('department_id') : null,
            status: $request->filled('status')
                ? DoctorStatus::tryFrom((string) $request->input('status'))
                : null,
            orderBy: (string) $request->input('order_by', 'created_at'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }
}
