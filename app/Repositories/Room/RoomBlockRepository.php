<?php

namespace App\Repositories\Room;

use App\DTOs\Room\RoomBlockFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\RoomBlock;
use App\Repositories\Contracts\RoomBlockRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class RoomBlockRepository implements RoomBlockRepositoryInterface
{
    private const ORDERABLE = ['starts_at', 'ends_at', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, RoomBlock>
     */
    public function paginate(RoomBlockFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<RoomBlock>
     */
    public function buildFilterQuery(RoomBlockFilterDTO $filters, array $relations = []): Builder
    {
        $query = RoomBlock::query()->with($relations);

        $query = EloquentFilterHelper::applyFilters(
            $filters->search,
            ['reason'],
            ['room_id' => $filters->roomId],
            $query,
        );

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'starts_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    public function hasOverlappingBlock(
        int $roomId,
        ?int $bedId,
        string $startsAt,
        string $endsAt,
        ?int $excludeId = null,
    ): bool {
        $query = RoomBlock::query()
            ->where('room_id', $roomId)
            ->where('starts_at', '<', $endsAt)
            ->where('ends_at', '>', $startsAt);

        if ($excludeId !== null) {
            $query->where('id', '!=', $excludeId);
        }

        if ($bedId !== null) {
            $query->where(function (Builder $nested) use ($bedId): void {
                $nested->whereNull('bed_id')->orWhere('bed_id', $bedId);
            });
        }

        return $query->exists();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?RoomBlock
    {
        return RoomBlock::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): RoomBlock
    {
        return RoomBlock::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(RoomBlock $block, array $data): RoomBlock
    {
        $block->update($data);

        return $block->refresh();
    }

    public function delete(RoomBlock $block): bool
    {
        return (bool) $block->delete();
    }
}
