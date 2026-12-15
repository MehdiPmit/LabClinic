<?php

namespace App\Repositories\Room;

use App\DTOs\Room\BedFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\Bed;
use App\Repositories\Contracts\BedRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class BedRepository implements BedRepositoryInterface
{
    private const ORDERABLE = ['bed_no', 'daily_charge', 'status', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Bed>
     */
    public function paginate(BedFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Bed>
     */
    public function buildFilterQuery(BedFilterDTO $filters, array $relations = []): Builder
    {
        $query = Bed::query()->with($relations);

        $query = EloquentFilterHelper::applyFilters(
            $filters->search,
            ['bed_no'],
            [
                'room_id' => $filters->roomId,
                'status' => $filters->status?->value,
            ],
            $query,
        );

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'bed_no';
        $orderDirection = strtolower($filters->orderDirection) === 'desc' ? 'desc' : 'asc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @return Collection<int, Bed>
     */
    public function listAll(): Collection
    {
        return Bed::query()->with('room')->orderBy('room_id')->orderBy('bed_no')->get();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Bed
    {
        return Bed::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Bed
    {
        return Bed::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Bed $bed, array $data): Bed
    {
        $bed->update($data);

        return $bed->refresh();
    }

    public function delete(Bed $bed): bool
    {
        return (bool) $bed->delete();
    }
}
