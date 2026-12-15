<?php

namespace App\Repositories\Reminder;

use App\DTOs\Reminder\SmsAttemptFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\SmsAttempt;
use App\Repositories\Contracts\SmsAttemptRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class SmsAttemptRepository implements SmsAttemptRepositoryInterface
{
    private const ORDERABLE = ['attempted_at', 'status', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, SmsAttempt>
     */
    public function paginate(SmsAttemptFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<SmsAttempt>
     */
    public function buildFilterQuery(SmsAttemptFilterDTO $filters, array $relations = []): Builder
    {
        $query = SmsAttempt::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                EloquentFilterHelper::applySearchFilters($search, $nested, ['recipient', 'provider_reference', 'error_message']);
                $nested->orWhereHas('reminder.patient', function (Builder $patientQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $patientQuery, ['name', 'patient_no']);
                });
            });
        }

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'reminder_id' => $filters->reminderId,
            'status' => $filters->status?->value,
        ]);

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'attempted_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): SmsAttempt
    {
        return SmsAttempt::query()->create($data);
    }
}
