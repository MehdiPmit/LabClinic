<?php

namespace App\Repositories\Contracts;

use App\DTOs\Billing\PaymentFilterDTO;
use App\Models\Payment;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface PaymentRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Payment>
     */
    public function paginate(PaymentFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Payment>
     */
    public function buildFilterQuery(PaymentFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, Payment>
     */
    public function listForSelect(): Collection;

    /**
     * @return array{total_collected: float, total_refunded: float, net_collected: float, today_collected: float}
     */
    public function deskSummary(): array;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Payment;

    public function nextReceiptNumber(): string;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Payment;

    public function delete(Payment $payment): bool;
}
