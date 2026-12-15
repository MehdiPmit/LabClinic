<?php

namespace App\Repositories\Contracts;

use App\DTOs\Doctor\DepartmentFilterDTO;
use App\Models\Department;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface DepartmentRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Department>
     */
    public function paginate(DepartmentFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Department>
     */
    public function buildFilterQuery(DepartmentFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, Department>
     */
    public function listAll(): Collection;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Department;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Department;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Department $department, array $data): Department;

    public function delete(Department $department): bool;
}
