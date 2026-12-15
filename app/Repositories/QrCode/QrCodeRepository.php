<?php

namespace App\Repositories\QrCode;

use App\DTOs\QrCode\QrCodeFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\QrCode;
use App\Repositories\Contracts\QrCodeRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class QrCodeRepository implements QrCodeRepositoryInterface
{
    private const ORDERABLE = ['expires_at', 'revoked_at', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, QrCode>
     */
    public function paginate(QrCodeFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<QrCode>
     */
    public function buildFilterQuery(QrCodeFilterDTO $filters, array $relations = []): Builder
    {
        $query = QrCode::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                $nested->whereHas('patient', function (Builder $patientQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $patientQuery, ['name', 'patient_no']);
                })->orWhereHas('prescription', function (Builder $rxQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $rxQuery, ['prescription_no']);
                });
            });
        }

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'patient_id' => $filters->patientId,
            'prescription_id' => $filters->prescriptionId,
        ]);

        if ($filters->state === 'active') {
            $query->whereNull('revoked_at')->where(function (Builder $q): void {
                $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
            });
        } elseif ($filters->state === 'revoked') {
            $query->whereNotNull('revoked_at');
        } elseif ($filters->state === 'expired') {
            $query->whereNull('revoked_at')->whereNotNull('expires_at')->where('expires_at', '<=', now());
        }

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'created_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?QrCode
    {
        return QrCode::query()->with($relations)->find($id);
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findByTokenHash(string $tokenHash, array $relations = []): ?QrCode
    {
        return QrCode::query()->with($relations)->where('token_hash', $tokenHash)->first();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): QrCode
    {
        return QrCode::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(QrCode $qrCode, array $data): QrCode
    {
        $qrCode->update($data);

        return $qrCode->refresh();
    }

    public function delete(QrCode $qrCode): bool
    {
        return (bool) $qrCode->delete();
    }
}
