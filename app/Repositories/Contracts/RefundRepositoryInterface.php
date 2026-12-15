<?php

namespace App\Repositories\Contracts;

use App\DTOs\Billing\RefundFilterDTO;
use App\Models\Refund;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

interface RefundRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Refund>
     */
    public function paginate(RefundFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Refund>
     */
    public function buildFilterQuery(RefundFilterDTO $filters, array $relations = []): Builder;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Refund;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Refund;

    public function delete(Refund $refund): bool;
}
