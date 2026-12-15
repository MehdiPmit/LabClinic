<?php

namespace App\Repositories\Contracts;

use App\DTOs\Clinical\MedicineFilterDTO;
use App\Models\Medicine;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface MedicineRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Medicine>
     */
    public function paginate(MedicineFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Medicine>
     */
    public function buildFilterQuery(MedicineFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, Medicine>
     */
    public function listAll(): Collection;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Medicine;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Medicine;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Medicine $medicine, array $data): Medicine;

    public function delete(Medicine $medicine): bool;
}
