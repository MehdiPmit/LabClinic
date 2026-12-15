<?php

namespace App\Services\Room;

use App\DTOs\Room\RoomBlockDTO;
use App\DTOs\Room\RoomBlockFilterDTO;
use App\Models\RoomBlock;
use App\Repositories\Contracts\BedRepositoryInterface;
use App\Repositories\Contracts\RoomBlockRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RoomBlockService
{
    public function __construct(
        protected RoomBlockRepositoryInterface $blocks,
        protected BedRepositoryInterface $beds,
    ) {}

    /**
     * @return LengthAwarePaginator<int, RoomBlock>
     */
    public function paginate(RoomBlockFilterDTO $filters): LengthAwarePaginator
    {
        return $this->blocks->paginate($filters, $filters->perPage, ['room.roomType', 'bed']);
    }

    public function create(RoomBlockDTO $dto): RoomBlock
    {
        if ($dto->endsAt <= $dto->startsAt) {
            throw ValidationException::withMessages([
                'ends_at' => __('Block end time must be after start time.'),
            ]);
        }

        if ($dto->bedId !== null) {
            $bed = $this->beds->findById($dto->bedId);
            if ($bed === null || $bed->room_id !== $dto->roomId) {
                throw ValidationException::withMessages([
                    'bed_id' => __('Selected bed does not belong to this room.'),
                ]);
            }
        }

        return DB::transaction(fn (): RoomBlock => $this->blocks->create($dto->toArray())->load(['room', 'bed']));
    }

    public function update(RoomBlock $block, RoomBlockDTO $dto): RoomBlock
    {
        if ($dto->endsAt <= $dto->startsAt) {
            throw ValidationException::withMessages([
                'ends_at' => __('Block end time must be after start time.'),
            ]);
        }

        if ($dto->bedId !== null) {
            $bed = $this->beds->findById($dto->bedId);
            if ($bed === null || $bed->room_id !== $dto->roomId) {
                throw ValidationException::withMessages([
                    'bed_id' => __('Selected bed does not belong to this room.'),
                ]);
            }
        }

        return DB::transaction(fn (): RoomBlock => $this->blocks->update($block, $dto->toArray())->load(['room', 'bed']));
    }

    public function delete(RoomBlock $block): bool
    {
        return DB::transaction(fn (): bool => $this->blocks->delete($block));
    }
}
