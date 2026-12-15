<?php

namespace App\Repositories\Reminder;

use App\DTOs\Reminder\ReminderFilterDTO;
use App\Enums\AppointmentStatus;
use App\Enums\FollowUpStatus;
use App\Enums\MedicationScheduleStatus;
use App\Enums\ReminderStatus;
use App\Helpers\EloquentFilterHelper;
use App\Models\Appointment;
use App\Models\FollowUp;
use App\Models\MedicationTime;
use App\Models\Reminder;
use App\Repositories\Contracts\ReminderRepositoryInterface;
use Carbon\CarbonInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class ReminderRepository implements ReminderRepositoryInterface
{
    private const ORDERABLE = ['send_at', 'kind', 'status', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Reminder>
     */
    public function paginate(ReminderFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Reminder>
     */
    public function buildFilterQuery(ReminderFilterDTO $filters, array $relations = []): Builder
    {
        $query = Reminder::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                EloquentFilterHelper::applySearchFilters($search, $nested, ['dedupe_key']);
                $nested->orWhereHas('patient', function (Builder $patientQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $patientQuery, ['name', 'patient_no', 'phone']);
                });
            });
        }

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'patient_id' => $filters->patientId,
            'kind' => $filters->kind?->value,
            'status' => $filters->status?->value,
        ]);

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'send_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Reminder
    {
        return Reminder::query()->with($relations)->find($id);
    }

    public function findByDedupeKey(string $dedupeKey): ?Reminder
    {
        return Reminder::query()->where('dedupe_key', $dedupeKey)->first();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Reminder
    {
        return Reminder::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Reminder $reminder, array $data): Reminder
    {
        $reminder->update($data);

        return $reminder->refresh();
    }

    public function delete(Reminder $reminder): bool
    {
        return (bool) $reminder->delete();
    }

    /**
     * @return Collection<int, Reminder>
     */
    public function duePending(CarbonInterface $asOf, int $limit = 100): Collection
    {
        return Reminder::query()
            ->with([
                'patient.reminderPreference',
                'appointment.doctor.user',
                'followUp',
                'medicationTime.schedule.prescriptionItem',
            ])
            ->where('status', ReminderStatus::PENDING)
            ->where('send_at', '<=', $asOf)
            ->orderBy('send_at')
            ->limit($limit)
            ->get();
    }

    /**
     * @return Collection<int, Appointment>
     */
    public function upcomingConfirmedAppointments(CarbonInterface $from, CarbonInterface $to): Collection
    {
        return Appointment::query()
            ->with(['patient.reminderPreference', 'slot'])
            ->whereIn('status', [AppointmentStatus::CONFIRMED, AppointmentStatus::REQUESTED])
            ->whereHas('slot', function (Builder $slotQuery) use ($from, $to): void {
                $slotQuery->whereBetween('starts_at', [$from, $to]);
            })
            ->get();
    }

    /**
     * @return Collection<int, FollowUp>
     */
    public function upcomingPendingFollowUps(CarbonInterface $fromDate, CarbonInterface $toDate): Collection
    {
        return FollowUp::query()
            ->with(['consultation.appointment.patient.reminderPreference'])
            ->where('status', FollowUpStatus::PENDING)
            ->whereBetween('visit_date', [$fromDate->toDateString(), $toDate->toDateString()])
            ->get();
    }

    /**
     * @return Collection<int, MedicationTime>
     */
    public function activeMedicationTimes(CarbonInterface $onDate): Collection
    {
        $date = $onDate->toDateString();

        return MedicationTime::query()
            ->with(['schedule.prescriptionItem.prescription.consultation.appointment.patient.reminderPreference'])
            ->whereHas('schedule', function (Builder $scheduleQuery) use ($date): void {
                $scheduleQuery->where('status', MedicationScheduleStatus::ACTIVE)
                    ->whereDate('start_date', '<=', $date)
                    ->whereDate('end_date', '>=', $date);
            })
            ->get();
    }
}
