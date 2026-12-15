<?php

namespace App\Repositories\Billing;

use App\DTOs\Billing\ServiceFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\Service;
use App\Repositories\Contracts\ServiceRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class ServiceRepository implements ServiceRepositoryInterface
{
    private const ORDERABLE = ['name', 'price', 'status', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Service>
     */
    public function paginate(ServiceFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Service>
     */
    public function buildFilterQuery(ServiceFilterDTO $filters, array $relations = []): Builder
    {
        $query = Service::query()->with($relations);

        $query = EloquentFilterHelper::applyFilters(
            $filters->search,
            ['name'],
            ['status' => $filters->status?->value],
            $query,
        );

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'name';
        $orderDirection = strtolower($filters->orderDirection) === 'desc' ? 'desc' : 'asc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @return Collection<int, Service>
     */
    public function listAll(): Collection
    {
        return Service::query()->orderBy('name')->get();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Service
    {
        return Service::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Service
    {
        return Service::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Service $service, array $data): Service
    {
        $service->update($data);

        return $service->refresh();
    }

    public function delete(Service $service): bool
    {
        return (bool) $service->delete();
    }
}
