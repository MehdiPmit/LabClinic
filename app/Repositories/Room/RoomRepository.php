<?php

namespace App\Repositories\Room;

use App\DTOs\Room\RoomFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\Room;
use App\Repositories\Contracts\RoomRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class RoomRepository implements RoomRepositoryInterface
{
    private const ORDERABLE = ['room_no', 'daily_charge', 'status', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Room>
     */
    public function paginate(RoomFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Room>
     */
    public function buildFilterQuery(RoomFilterDTO $filters, array $relations = []): Builder
    {
        $query = Room::query()->with($relations)->withCount('beds');

        $query = EloquentFilterHelper::applyFilters(
            $filters->search,
            ['room_no'],
            [
                'room_type_id' => $filters->roomTypeId,
                'status' => $filters->status?->value,
            ],
            $query,
        );

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'room_no';
        $orderDirection = strtolower($filters->orderDirection) === 'desc' ? 'desc' : 'asc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @return Collection<int, Room>
     */
    public function listAll(): Collection
    {
        return Room::query()->with(['roomType', 'beds'])->orderBy('room_no')->get();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Room
    {
        return Room::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Room
    {
        return Room::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Room $room, array $data): Room
    {
        $room->update($data);

        return $room->refresh();
    }

    public function delete(Room $room): bool
    {
        return (bool) $room->delete();
    }
}
