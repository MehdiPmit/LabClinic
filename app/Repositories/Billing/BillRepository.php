<?php

namespace App\Repositories\Billing;

use App\DTOs\Billing\BillFilterDTO;
use App\Enums\BillStatus;
use App\Helpers\EloquentFilterHelper;
use App\Models\Bill;
use App\Models\BillItem;
use App\Models\Payment;
use App\Models\Refund;
use App\Repositories\Contracts\BillRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class BillRepository implements BillRepositoryInterface
{
    private const ORDERABLE = ['bill_no', 'status', 'issued_at', 'discount', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Bill>
     */
    public function paginate(BillFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Bill>
     */
    public function buildFilterQuery(BillFilterDTO $filters, array $relations = []): Builder
    {
        $query = Bill::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                EloquentFilterHelper::applySearchFilters($search, $nested, ['bill_no']);
                $nested->orWhereHas('patient', function (Builder $patientQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $patientQuery, ['name', 'patient_no', 'phone']);
                });
            });
        }

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'patient_id' => $filters->patientId,
            'status' => $filters->status?->value,
        ]);

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'issued_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @return Collection<int, Bill>
     */
    public function listForSelect(): Collection
    {
        return Bill::query()
            ->with(['patient', 'items', 'payments.refunds'])
            ->orderByDesc('issued_at')
            ->limit(200)
            ->get();
    }

    /**
     * @return Collection<int, Bill>
     */
    public function recentBills(int $limit = 12): Collection
    {
        return Bill::query()
            ->with(['patient', 'creator', 'items.service', 'payments.refunds', 'payments.receiver'])
            ->orderByDesc('issued_at')
            ->orderByDesc('id')
            ->limit($limit)
            ->get();
    }

    /**
     * @return array{today_billed: float, today_collected: float, outstanding_due: float}
     */
    public function deskSummary(): array
    {
        $today = now()->toDateString();

        $activeBills = Bill::query()
            ->where('status', '!=', BillStatus::CANCELLED->value)
            ->with(['items', 'payments.refunds'])
            ->get();

        $todayBilled = 0.0;
        $outstandingDue = 0.0;

        foreach ($activeBills as $bill) {
            $subtotal = (float) $bill->items->sum(
                fn (BillItem $item): float => (float) $item->quantity * (float) $item->unit_price,
            );
            $total = max(0.0, $subtotal - (float) $bill->discount);
            $paid = (float) $bill->payments->sum(fn (Payment $payment): float => (float) $payment->amount);
            $refunded = (float) $bill->payments->sum(
                fn (Payment $payment): float => (float) $payment->refunds->sum(fn (Refund $refund): float => (float) $refund->amount),
            );
            $netPaid = max(0.0, $paid - $refunded);
            $balanceDue = max(0.0, $total - $netPaid);

            if ($bill->issued_at->toDateString() === $today) {
                $todayBilled += $total;
            }

            if ($bill->status !== BillStatus::DRAFT) {
                $outstandingDue += $balanceDue;
            }
        }

        $todayCollected = (float) Payment::query()
            ->whereDate('paid_at', $today)
            ->sum('amount');

        return [
            'today_billed' => round($todayBilled, 2),
            'today_collected' => round($todayCollected, 2),
            'outstanding_due' => round($outstandingDue, 2),
        ];
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Bill
    {
        return Bill::query()->with($relations)->find($id);
    }

    public function nextBillNumber(): string
    {
        $nextSequence = ((int) Bill::query()->max('id')) + 1;

        do {
            $candidate = 'INV-'.str_pad((string) $nextSequence, 6, '0', STR_PAD_LEFT);
            $exists = Bill::query()->where('bill_no', $candidate)->exists();
            $nextSequence++;
        } while ($exists);

        return $candidate;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Bill
    {
        return Bill::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Bill $bill, array $data): Bill
    {
        $bill->update($data);

        return $bill->refresh();
    }

    public function deleteItems(Bill $bill): void
    {
        $bill->items()->delete();
    }

    /**
     * @param  array<int, array<string, mixed>>  $items
     */
    public function createItems(Bill $bill, array $items): void
    {
        if ($items !== []) {
            $bill->items()->createMany($items);
        }
    }

    public function delete(Bill $bill): bool
    {
        return (bool) $bill->delete();
    }

    /**
     * @return LengthAwarePaginator<int, BillItem>
     */
    public function paginateSales(string $type = 'all', ?string $search = null, int $perPage = 15): LengthAwarePaginator
    {
        $query = BillItem::query()
            ->with([
                'bill.patient',
                'bill.creator',
                'bill.items.service',
                'bill.payments.refunds',
                'bill.payments.receiver',
                'service',
                'roomBooking.room',
            ])
            ->whereHas('bill', function (Builder $billQuery): void {
                $billQuery->where('status', '!=', BillStatus::CANCELLED->value);
            });

        if ($type === 'medicine') {
            $query->where(function (Builder $nested): void {
                $nested->where('description', 'like', 'Medicine:%')
                    ->orWhere('description', 'like', '%(Single pcs)%')
                    ->orWhere('description', 'like', '%(Full box%');
            });
        } elseif ($type === 'service') {
            $query->where(function (Builder $nested): void {
                $nested->whereNotNull('service_id')
                    ->orWhere('description', 'like', 'Service:%');
            });
        } elseif ($type === 'room') {
            $query->whereNotNull('room_booking_id')
                ->whereNull('service_id')
                ->where('description', 'not like', 'Medicine:%');
        }

        if ($search !== null && trim($search) !== '') {
            $term = trim($search);
            $query->where(function (Builder $nested) use ($term): void {
                EloquentFilterHelper::applySearchFilters($term, $nested, ['description']);
                $nested->orWhereHas('bill', function (Builder $billQuery) use ($term): void {
                    EloquentFilterHelper::applySearchFilters($term, $billQuery, ['bill_no']);
                })->orWhereHas('bill.patient', function (Builder $patientQuery) use ($term): void {
                    EloquentFilterHelper::applySearchFilters($term, $patientQuery, ['name', 'patient_no']);
                });
            });
        }

        return $query->orderByDesc('id')->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function updateItem(BillItem $item, array $data): BillItem
    {
        $item->update($data);

        return $item->refresh();
    }

    public function deleteItem(BillItem $item): bool
    {
        return (bool) $item->delete();
    }

    public function countItems(Bill $bill): int
    {
        return $bill->items()->count();
    }
}
