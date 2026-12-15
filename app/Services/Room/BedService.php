<?php

namespace App\Services\Room;

use App\DTOs\Room\BedDTO;
use App\DTOs\Room\BedFilterDTO;
use App\Models\Bed;
use App\Repositories\Contracts\BedRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class BedService
{
    public function __construct(
        protected BedRepositoryInterface $beds,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Bed>
     */
    public function paginate(BedFilterDTO $filters): LengthAwarePaginator
    {
        return $this->beds->paginate($filters, $filters->perPage, ['room.roomType']);
    }

    /**
     * @return Collection<int, Bed>
     */
    public function listAll(): Collection
    {
        return $this->beds->listAll();
    }

    public function create(BedDTO $dto): Bed
    {
        return DB::transaction(fn (): Bed => $this->beds->create($dto->toArray())->load('room'));
    }

    public function update(Bed $bed, BedDTO $dto): Bed
    {
        return DB::transaction(fn (): Bed => $this->beds->update($bed, $dto->toArray())->load('room'));
    }

    public function delete(Bed $bed): bool
    {
        return DB::transaction(fn (): bool => $this->beds->delete($bed));
    }
}
