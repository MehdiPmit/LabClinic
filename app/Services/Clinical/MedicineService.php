<?php

namespace App\Services\Clinical;

use App\DTOs\Clinical\MedicineDTO;
use App\DTOs\Clinical\MedicineFilterDTO;
use App\Models\Medicine;
use App\Repositories\Contracts\MedicineRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class MedicineService
{
    public function __construct(
        protected MedicineRepositoryInterface $medicines,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Medicine>
     */
    public function paginate(MedicineFilterDTO $filters): LengthAwarePaginator
    {
        return $this->medicines->paginate($filters, $filters->perPage);
    }

    /**
     * @return Collection<int, Medicine>
     */
    public function listAll(): Collection
    {
        return $this->medicines->listAll();
    }

    public function create(MedicineDTO $dto): Medicine
    {
        return DB::transaction(fn (): Medicine => $this->medicines->create($dto->toArray()));
    }

    public function update(Medicine $medicine, MedicineDTO $dto): Medicine
    {
        return DB::transaction(fn (): Medicine => $this->medicines->update($medicine, $dto->toArray()));
    }

    public function delete(Medicine $medicine): bool
    {
        return DB::transaction(fn (): bool => $this->medicines->delete($medicine));
    }
}
