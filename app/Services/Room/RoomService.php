<?php

namespace App\Services\Room;

use App\DTOs\Room\RoomDTO;
use App\DTOs\Room\RoomFilterDTO;
use App\Models\Room;
use App\Repositories\Contracts\RoomRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class RoomService
{
    public function __construct(
        protected RoomRepositoryInterface $rooms,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Room>
     */
    public function paginate(RoomFilterDTO $filters): LengthAwarePaginator
    {
        return $this->rooms->paginate($filters, $filters->perPage, ['roomType', 'beds']);
    }

    /**
     * @return Collection<int, Room>
     */
    public function listAll(): Collection
    {
        return $this->rooms->listAll();
    }

    public function create(RoomDTO $dto): Room
    {
        return DB::transaction(fn (): Room => $this->rooms->create($dto->toArray())->load('roomType'));
    }

    public function update(Room $room, RoomDTO $dto): Room
    {
        return DB::transaction(fn (): Room => $this->rooms->update($room, $dto->toArray())->load('roomType'));
    }

    public function delete(Room $room): bool
    {
        return DB::transaction(fn (): bool => $this->rooms->delete($room));
    }
}
