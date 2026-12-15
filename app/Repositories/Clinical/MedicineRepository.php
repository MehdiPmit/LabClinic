<?php

namespace App\Repositories\Clinical;

use App\DTOs\Clinical\MedicineFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\Medicine;
use App\Repositories\Contracts\MedicineRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class MedicineRepository implements MedicineRepositoryInterface
{
    private const ORDERABLE = ['name', 'status', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Medicine>
     */
    public function paginate(MedicineFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Medicine>
     */
    public function buildFilterQuery(MedicineFilterDTO $filters, array $relations = []): Builder
    {
        $query = Medicine::query()->with($relations);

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
     * @return Collection<int, Medicine>
     */
    public function listAll(): Collection
    {
        return Medicine::query()->orderBy('name')->get();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Medicine
    {
        return Medicine::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Medicine
    {
        return Medicine::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Medicine $medicine, array $data): Medicine
    {
        $medicine->update($data);

        return $medicine->refresh();
    }

    public function delete(Medicine $medicine): bool
    {
        return (bool) $medicine->delete();
    }
}
