<?php

namespace App\Repositories\Contracts;

use App\DTOs\Room\RoomFilterDTO;
use App\Models\Room;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface RoomRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Room>
     */
    public function paginate(RoomFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Room>
     */
    public function buildFilterQuery(RoomFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, Room>
     */
    public function listAll(): Collection;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Room;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Room;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Room $room, array $data): Room;

    public function delete(Room $room): bool;
}
