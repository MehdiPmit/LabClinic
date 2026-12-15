<?php

namespace App\Services\Doctor;

use App\DTOs\Doctor\DepartmentDTO;
use App\DTOs\Doctor\DepartmentFilterDTO;
use App\Models\Department;
use App\Repositories\Contracts\DepartmentRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class DepartmentService
{
    public function __construct(
        protected DepartmentRepositoryInterface $departments,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Department>
     */
    public function paginate(DepartmentFilterDTO $filters): LengthAwarePaginator
    {
        return $this->departments->paginate($filters, $filters->perPage);
    }

    /**
     * @return Collection<int, Department>
     */
    public function listAll(): Collection
    {
        return $this->departments->listAll();
    }

    public function create(DepartmentDTO $dto): Department
    {
        return DB::transaction(fn (): Department => $this->departments->create($dto->toArray()));
    }

    public function update(Department $department, DepartmentDTO $dto): Department
    {
        return DB::transaction(fn (): Department => $this->departments->update($department, $dto->toArray()));
    }

    public function delete(Department $department): bool
    {
        return DB::transaction(fn (): bool => $this->departments->delete($department));
    }
}
