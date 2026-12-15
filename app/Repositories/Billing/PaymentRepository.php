<?php

namespace App\Repositories\Billing;

use App\DTOs\Billing\PaymentFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\Payment;
use App\Models\Refund;
use App\Repositories\Contracts\PaymentRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class PaymentRepository implements PaymentRepositoryInterface
{
    private const ORDERABLE = ['receipt_no', 'amount', 'method', 'paid_at', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Payment>
     */
    public function paginate(PaymentFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Payment>
     */
    public function buildFilterQuery(PaymentFilterDTO $filters, array $relations = []): Builder
    {
        $query = Payment::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                EloquentFilterHelper::applySearchFilters($search, $nested, ['receipt_no', 'reference']);
                $nested->orWhereHas('bill', function (Builder $billQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $billQuery, ['bill_no']);
                });
            });
        }

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'bill_id' => $filters->billId,
            'method' => $filters->method?->value,
        ]);

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'paid_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @return Collection<int, Payment>
     */
    public function listForSelect(): Collection
    {
        return Payment::query()
            ->with(['bill.patient', 'refunds'])
            ->orderByDesc('paid_at')
            ->limit(200)
            ->get();
    }

    /**
     * @return array{total_collected: float, total_refunded: float, net_collected: float, today_collected: float}
     */
    public function deskSummary(): array
    {
        $today = now()->toDateString();

        $totalCollected = round((float) Payment::query()->sum('amount'), 2);
        $totalRefunded = round((float) Refund::query()->sum('amount'), 2);
        $todayCollected = round((float) Payment::query()->whereDate('paid_at', $today)->sum('amount'), 2);

        return [
            'total_collected' => $totalCollected,
            'total_refunded' => $totalRefunded,
            'net_collected' => round(max(0.0, $totalCollected - $totalRefunded), 2),
            'today_collected' => $todayCollected,
        ];
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Payment
    {
        return Payment::query()->with($relations)->find($id);
    }

    public function nextReceiptNumber(): string
    {
        $nextSequence = ((int) Payment::query()->max('id')) + 1;

        do {
            $candidate = 'RCP-'.str_pad((string) $nextSequence, 6, '0', STR_PAD_LEFT);
            $exists = Payment::query()->where('receipt_no', $candidate)->exists();
            $nextSequence++;
        } while ($exists);

        return $candidate;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Payment
    {
        return Payment::query()->create($data);
    }

    public function delete(Payment $payment): bool
    {
        return (bool) $payment->delete();
    }
}
