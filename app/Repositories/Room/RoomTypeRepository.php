<?php

namespace App\Repositories\Room;

use App\DTOs\Room\RoomTypeFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\RoomType;
use App\Repositories\Contracts\RoomTypeRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class RoomTypeRepository implements RoomTypeRepositoryInterface
{
    private const ORDERABLE = ['name', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, RoomType>
     */
    public function paginate(RoomTypeFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<RoomType>
     */
    public function buildFilterQuery(RoomTypeFilterDTO $filters, array $relations = []): Builder
    {
        $query = RoomType::query()->with($relations)->withCount('rooms');

        $query = EloquentFilterHelper::applySearchFilters($filters->search, $query, ['name', 'description']);

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'name';
        $orderDirection = strtolower($filters->orderDirection) === 'desc' ? 'desc' : 'asc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @return Collection<int, RoomType>
     */
    public function listAll(): Collection
    {
        return RoomType::query()->orderBy('name')->get();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?RoomType
    {
        return RoomType::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): RoomType
    {
        return RoomType::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(RoomType $roomType, array $data): RoomType
    {
        $roomType->update($data);

        return $roomType->refresh();
    }

    public function delete(RoomType $roomType): bool
    {
        return (bool) $roomType->delete();
    }
}
