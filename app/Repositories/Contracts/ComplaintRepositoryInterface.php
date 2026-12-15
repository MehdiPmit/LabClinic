<?php

namespace App\Repositories\Contracts;

use App\DTOs\Feedback\ComplaintFilterDTO;
use App\Models\Complaint;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

interface ComplaintRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Complaint>
     */
    public function paginate(ComplaintFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Complaint>
     */
    public function buildFilterQuery(ComplaintFilterDTO $filters, array $relations = []): Builder;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Complaint;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Complaint;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Complaint $complaint, array $data): Complaint;

    public function delete(Complaint $complaint): bool;
}
