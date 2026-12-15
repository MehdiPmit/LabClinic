<?php

namespace App\Repositories\Contracts;

use App\DTOs\Room\BedFilterDTO;
use App\Models\Bed;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface BedRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Bed>
     */
    public function paginate(BedFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Bed>
     */
    public function buildFilterQuery(BedFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, Bed>
     */
    public function listAll(): Collection;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Bed;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Bed;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Bed $bed, array $data): Bed;

    public function delete(Bed $bed): bool;
}
