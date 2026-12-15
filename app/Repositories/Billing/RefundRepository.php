<?php

namespace App\Repositories\Billing;

use App\DTOs\Billing\RefundFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\Refund;
use App\Repositories\Contracts\RefundRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class RefundRepository implements RefundRepositoryInterface
{
    private const ORDERABLE = ['amount', 'refunded_at', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Refund>
     */
    public function paginate(RefundFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Refund>
     */
    public function buildFilterQuery(RefundFilterDTO $filters, array $relations = []): Builder
    {
        $query = Refund::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                EloquentFilterHelper::applySearchFilters($search, $nested, ['reason', 'reference']);
                $nested->orWhereHas('payment', function (Builder $paymentQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $paymentQuery, ['receipt_no']);
                });
            });
        }

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'payment_id' => $filters->paymentId,
        ]);

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'refunded_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Refund
    {
        return Refund::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Refund
    {
        return Refund::query()->create($data);
    }

    public function delete(Refund $refund): bool
    {
        return (bool) $refund->delete();
    }
}
