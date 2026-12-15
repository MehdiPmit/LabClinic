<?php

namespace App\Services\Room;

use App\DTOs\Room\RoomTypeDTO;
use App\DTOs\Room\RoomTypeFilterDTO;
use App\Models\RoomType;
use App\Repositories\Contracts\RoomTypeRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class RoomTypeService
{
    public function __construct(
        protected RoomTypeRepositoryInterface $roomTypes,
    ) {}

    /**
     * @return LengthAwarePaginator<int, RoomType>
     */
    public function paginate(RoomTypeFilterDTO $filters): LengthAwarePaginator
    {
        return $this->roomTypes->paginate($filters, $filters->perPage);
    }

    /**
     * @return Collection<int, RoomType>
     */
    public function listAll(): Collection
    {
        return $this->roomTypes->listAll();
    }

    public function create(RoomTypeDTO $dto): RoomType
    {
        return DB::transaction(fn (): RoomType => $this->roomTypes->create($dto->toArray()));
    }

    public function update(RoomType $roomType, RoomTypeDTO $dto): RoomType
    {
        return DB::transaction(fn (): RoomType => $this->roomTypes->update($roomType, $dto->toArray()));
    }

    public function delete(RoomType $roomType): bool
    {
        return DB::transaction(fn (): bool => $this->roomTypes->delete($roomType));
    }
}
