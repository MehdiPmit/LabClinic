<?php

namespace App\Services\Patient;

use App\DTOs\Patient\ReminderPreferenceDTO;
use App\DTOs\Patient\ReminderPreferenceFilterDTO;
use App\Models\ReminderPreference;
use App\Repositories\Contracts\ReminderPreferenceRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class ReminderPreferenceService
{
    public function __construct(
        protected ReminderPreferenceRepositoryInterface $preferences,
    ) {}

    /**
     * @return LengthAwarePaginator<int, ReminderPreference>
     */
    public function paginate(ReminderPreferenceFilterDTO $filters): LengthAwarePaginator
    {
        return $this->preferences->paginate($filters, $filters->perPage, ['patient']);
    }

    public function upsert(ReminderPreferenceDTO $dto): ReminderPreference
    {
        return DB::transaction(
            fn (): ReminderPreference => $this->preferences
                ->upsertForPatient($dto->patientId, $dto->toArray())
                ->load('patient'),
        );
    }
}
