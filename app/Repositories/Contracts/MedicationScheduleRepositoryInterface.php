<?php

namespace App\Repositories\Contracts;

use App\DTOs\Clinical\MedicationScheduleFilterDTO;
use App\Models\MedicationSchedule;
use App\Models\PrescriptionItem;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface MedicationScheduleRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, MedicationSchedule>
     */
    public function paginate(MedicationScheduleFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<MedicationSchedule>
     */
    public function buildFilterQuery(MedicationScheduleFilterDTO $filters, array $relations = []): Builder;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?MedicationSchedule;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): MedicationSchedule;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(MedicationSchedule $schedule, array $data): MedicationSchedule;

    public function deleteTimes(MedicationSchedule $schedule): void;

    /**
     * @param  array<int, string>  $takingTimes
     */
    public function createTimes(MedicationSchedule $schedule, array $takingTimes): void;

    public function delete(MedicationSchedule $schedule): bool;

    /**
     * @return Collection<int, PrescriptionItem>
     */
    public function listPrescriptionItemsForSelect(): Collection;
}
