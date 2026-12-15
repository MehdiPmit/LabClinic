<?php

namespace App\Repositories\Contracts;

use App\DTOs\Room\RoomTypeFilterDTO;
use App\Models\RoomType;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface RoomTypeRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, RoomType>
     */
    public function paginate(RoomTypeFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<RoomType>
     */
    public function buildFilterQuery(RoomTypeFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, RoomType>
     */
    public function listAll(): Collection;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?RoomType;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): RoomType;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(RoomType $roomType, array $data): RoomType;

    public function delete(RoomType $roomType): bool;
}
