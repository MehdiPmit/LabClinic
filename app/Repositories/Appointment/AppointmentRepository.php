<?php

namespace App\Repositories\Appointment;

use App\DTOs\Appointment\AppointmentFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\Appointment;
use App\Models\Patient;
use App\Repositories\Contracts\AppointmentRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;

class AppointmentRepository implements AppointmentRepositoryInterface
{
    private const ORDERABLE = ['requested_at', 'status', 'queue_no', 'booked_fee', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Appointment>
     */
    public function paginate(AppointmentFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Appointment>
     */
    public function buildFilterQuery(AppointmentFilterDTO $filters, array $relations = []): Builder
    {
        $query = Appointment::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                $nested->whereHas('patient', function (Builder $patientQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $patientQuery, ['name', 'patient_no', 'phone']);
                })->orWhereHas('doctor', function (Builder $doctorQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $doctorQuery, ['registration_no']);
                })->orWhereHas('doctor.user', function (Builder $doctorUserQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $doctorUserQuery, ['name', 'email']);
                })->orWhereHas('doctor.department', function (Builder $departmentQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $departmentQuery, ['name']);
                });
            });
        }

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'patient_id' => $filters->patientId,
            'doctor_id' => $filters->doctorId,
            'status' => $filters->status?->value,
        ]);

        if ($filters->fromDate !== null && $filters->toDate !== null) {
            $query = EloquentFilterHelper::applyDateRangeFilter($query, 'requested_at', $filters->fromDate, $filters->toDate);
        }

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'requested_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @return Collection<int, Appointment>
     */
    public function listForSelect(): Collection
    {
        return Appointment::query()
            ->with(['patient', 'doctor.user'])
            ->orderByDesc('requested_at')
            ->limit(200)
            ->get();
    }

    /**
     * @return Collection<int, Appointment>
     */
    public function todaySerials(): Collection
    {
        $today = now()->toDateString();

        return Appointment::query()
            ->with([
                'patient' => fn ($query) => $query->withCount(['appointments', 'bills']),
                'doctor.user',
                'doctor.department',
                'slot',
                'activeSlot',
                'consultation',
            ])
            ->whereDate('requested_at', $today)
            ->orderByRaw('CASE WHEN queue_no IS NULL THEN 1 ELSE 0 END')
            ->orderBy('queue_no')
            ->orderBy('id')
            ->get();
    }

    /**
     * @return Collection<int, Appointment>
     */
    public function todayQueue(?int $doctorId = null): Collection
    {
        $today = now()->toDateString();

        $query = Appointment::query()
            ->with([
                'patient' => fn ($q) => $q->withCount(['appointments', 'bills']),
                'doctor.user',
                'doctor.department',
                'slot',
                'consultation.followUps',
                'consultation.prescriptions.items.medicine',
                'consultation.prescriptions.items.medicationSchedules.times',
                'consultation.patientReports.uploader',
            ])
            ->whereDate('requested_at', $today);

        if ($doctorId !== null) {
            $query->where('doctor_id', $doctorId);
        }

        return $query
            ->orderByRaw('CASE WHEN queue_no IS NULL THEN 1 ELSE 0 END')
            ->orderBy('queue_no')
            ->orderBy('id')
            ->get();
    }

    /**
     * @return Collection<int, Patient>
     */
    public function listPatients(): Collection
    {
        return Patient::query()
            ->withCount(['appointments', 'bills'])
            ->orderBy('name')
            ->get();
    }

    public function hasPriorAppointments(int $patientId): bool
    {
        return Appointment::query()->where('patient_id', $patientId)->exists();
    }

    public function nextQueueNumberForDate(string $date): int
    {
        $targetDate = Carbon::parse($date)->toDateString();

        $maxQueue = (int) Appointment::query()
            ->whereDate('requested_at', $targetDate)
            ->max('queue_no');

        return $maxQueue + 1;
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Appointment
    {
        return Appointment::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Appointment
    {
        return Appointment::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Appointment $appointment, array $data): Appointment
    {
        $appointment->update($data);

        return $appointment->refresh();
    }

    public function delete(Appointment $appointment): bool
    {
        return (bool) $appointment->delete();
    }
}
