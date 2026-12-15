<?php

namespace App\Repositories\Contracts;

use App\DTOs\Billing\BillFilterDTO;
use App\Models\Bill;
use App\Models\BillItem;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface BillRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Bill>
     */
    public function paginate(BillFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Bill>
     */
    public function buildFilterQuery(BillFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, Bill>
     */
    public function listForSelect(): Collection;

    /**
     * @return Collection<int, Bill>
     */
    public function recentBills(int $limit = 12): Collection;

    /**
     * @return array{today_billed: float, today_collected: float, outstanding_due: float}
     */
    public function deskSummary(): array;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Bill;

    public function nextBillNumber(): string;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Bill;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Bill $bill, array $data): Bill;

    public function deleteItems(Bill $bill): void;

    /**
     * @param  array<int, array<string, mixed>>  $items
     */
    public function createItems(Bill $bill, array $items): void;

    public function delete(Bill $bill): bool;

    /**
     * @return LengthAwarePaginator<int, BillItem>
     */
    public function paginateSales(string $type = 'all', ?string $search = null, int $perPage = 15): LengthAwarePaginator;

    /**
     * @param  array<string, mixed>  $data
     */
    public function updateItem(BillItem $item, array $data): BillItem;

    public function deleteItem(BillItem $item): bool;

    public function countItems(Bill $bill): int;
}
