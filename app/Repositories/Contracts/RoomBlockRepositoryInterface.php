<?php

namespace App\Repositories\Contracts;

use App\DTOs\Room\RoomBlockFilterDTO;
use App\Models\RoomBlock;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

interface RoomBlockRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, RoomBlock>
     */
    public function paginate(RoomBlockFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<RoomBlock>
     */
    public function buildFilterQuery(RoomBlockFilterDTO $filters, array $relations = []): Builder;

    public function hasOverlappingBlock(
        int $roomId,
        ?int $bedId,
        string $startsAt,
        string $endsAt,
        ?int $excludeId = null,
    ): bool;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?RoomBlock;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): RoomBlock;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(RoomBlock $block, array $data): RoomBlock;

    public function delete(RoomBlock $block): bool;
}
