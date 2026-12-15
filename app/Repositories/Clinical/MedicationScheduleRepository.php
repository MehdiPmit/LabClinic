<?php

namespace App\Repositories\Clinical;

use App\DTOs\Clinical\MedicationScheduleFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\MedicationSchedule;
use App\Models\PrescriptionItem;
use App\Repositories\Contracts\MedicationScheduleRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class MedicationScheduleRepository implements MedicationScheduleRepositoryInterface
{
    private const ORDERABLE = ['start_date', 'end_date', 'status', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, MedicationSchedule>
     */
    public function paginate(MedicationScheduleFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<MedicationSchedule>
     */
    public function buildFilterQuery(MedicationScheduleFilterDTO $filters, array $relations = []): Builder
    {
        $query = MedicationSchedule::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                $nested->whereHas('prescriptionItem', function (Builder $itemQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $itemQuery, ['medicine_name', 'dose']);
                })->orWhereHas('prescriptionItem.prescription', function (Builder $rxQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $rxQuery, ['prescription_no']);
                })->orWhereHas('prescriptionItem.prescription.consultation.appointment.patient', function (Builder $patientQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $patientQuery, ['name', 'patient_no']);
                });
            });
        }

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'prescription_item_id' => $filters->prescriptionItemId,
            'status' => $filters->status?->value,
        ]);

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'start_date';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?MedicationSchedule
    {
        return MedicationSchedule::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): MedicationSchedule
    {
        return MedicationSchedule::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(MedicationSchedule $schedule, array $data): MedicationSchedule
    {
        $schedule->update($data);

        return $schedule->refresh();
    }

    public function deleteTimes(MedicationSchedule $schedule): void
    {
        $schedule->times()->delete();
    }

    /**
     * @param  array<int, string>  $takingTimes
     */
    public function createTimes(MedicationSchedule $schedule, array $takingTimes): void
    {
        foreach ($takingTimes as $time) {
            $schedule->times()->create(['taking_time' => $time]);
        }
    }

    public function delete(MedicationSchedule $schedule): bool
    {
        return (bool) $schedule->delete();
    }

    /**
     * @return Collection<int, PrescriptionItem>
     */
    public function listPrescriptionItemsForSelect(): Collection
    {
        return PrescriptionItem::query()
            ->with(['prescription.consultation.appointment.patient'])
            ->orderByDesc('id')
            ->limit(150)
            ->get();
    }
}
