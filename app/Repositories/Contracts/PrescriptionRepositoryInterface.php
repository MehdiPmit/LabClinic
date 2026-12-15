<?php

namespace App\Repositories\Contracts;

use App\DTOs\Clinical\PrescriptionFilterDTO;
use App\Models\Prescription;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface PrescriptionRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Prescription>
     */
    public function paginate(PrescriptionFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Prescription>
     */
    public function buildFilterQuery(PrescriptionFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, Prescription>
     */
    public function listForSelect(int $limit = 100): Collection;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Prescription;

    public function nextPrescriptionNumber(): string;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Prescription;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Prescription $prescription, array $data): Prescription;

    public function deleteItems(Prescription $prescription): void;

    /**
     * @param  array<int, array<string, mixed>>  $items
     */
    public function createItems(Prescription $prescription, array $items): void;

    public function delete(Prescription $prescription): bool;
}
