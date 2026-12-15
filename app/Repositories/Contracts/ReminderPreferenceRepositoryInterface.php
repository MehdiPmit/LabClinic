<?php

namespace App\Repositories\Contracts;

use App\DTOs\Patient\ReminderPreferenceFilterDTO;
use App\Models\ReminderPreference;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

interface ReminderPreferenceRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, ReminderPreference>
     */
    public function paginate(ReminderPreferenceFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<ReminderPreference>
     */
    public function buildFilterQuery(ReminderPreferenceFilterDTO $filters, array $relations = []): Builder;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?ReminderPreference;

    public function findByPatientId(int $patientId): ?ReminderPreference;

    /**
     * @param  array<string, mixed>  $data
     */
    public function upsertForPatient(int $patientId, array $data): ReminderPreference;
}
