<?php

namespace App\Repositories\Contracts;

use App\DTOs\Billing\ServiceFilterDTO;
use App\Models\Service;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface ServiceRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Service>
     */
    public function paginate(ServiceFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Service>
     */
    public function buildFilterQuery(ServiceFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, Service>
     */
    public function listAll(): Collection;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Service;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Service;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Service $service, array $data): Service;

    public function delete(Service $service): bool;
}
