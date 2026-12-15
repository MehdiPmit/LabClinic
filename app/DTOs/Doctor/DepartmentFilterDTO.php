<?php

namespace App\DTOs\Doctor;

use App\Enums\DepartmentStatus;
use Illuminate\Http\Request;

final readonly class DepartmentFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?DepartmentStatus $status = null,
        public string $orderBy = 'name',
        public string $orderDirection = 'asc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            status: $request->filled('status')
                ? DepartmentStatus::tryFrom((string) $request->input('status'))
                : null,
            orderBy: (string) $request->input('order_by', 'name'),
            orderDirection: (string) $request->input('order_direction', 'asc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }
}
