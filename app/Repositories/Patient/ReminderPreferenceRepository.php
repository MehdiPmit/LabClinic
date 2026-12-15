<?php

namespace App\Repositories\Patient;

use App\DTOs\Patient\ReminderPreferenceFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\ReminderPreference;
use App\Repositories\Contracts\ReminderPreferenceRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class ReminderPreferenceRepository implements ReminderPreferenceRepositoryInterface
{
    private const ORDERABLE = ['updated_at', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, ReminderPreference>
     */
    public function paginate(ReminderPreferenceFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<ReminderPreference>
     */
    public function buildFilterQuery(ReminderPreferenceFilterDTO $filters, array $relations = []): Builder
    {
        $query = ReminderPreference::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->whereHas('patient', function (Builder $patientQuery) use ($search): void {
                EloquentFilterHelper::applySearchFilters($search, $patientQuery, ['name', 'patient_no', 'phone']);
            });
        }

        if ($filters->patientId !== null) {
            $query->where('patient_id', $filters->patientId);
        }

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'updated_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?ReminderPreference
    {
        return ReminderPreference::query()->with($relations)->find($id);
    }

    public function findByPatientId(int $patientId): ?ReminderPreference
    {
        return ReminderPreference::query()->where('patient_id', $patientId)->first();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function upsertForPatient(int $patientId, array $data): ReminderPreference
    {
        return ReminderPreference::query()->updateOrCreate(
            ['patient_id' => $patientId],
            $data,
        );
    }
}
