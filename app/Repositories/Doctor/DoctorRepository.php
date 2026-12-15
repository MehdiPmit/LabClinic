<?php

namespace App\Repositories\Doctor;

use App\DTOs\Doctor\DoctorFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\Appointment;
use App\Models\AppointmentHistory;
use App\Models\Doctor;
use App\Models\DoctorLeave;
use App\Models\DoctorSchedule;
use App\Models\DoctorSlot;
use App\Models\User;
use App\Repositories\Contracts\DoctorRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class DoctorRepository implements DoctorRepositoryInterface
{
    private const ORDERABLE = ['registration_no', 'visit_fee', 'status', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Doctor>
     */
    public function paginate(DoctorFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Doctor>
     */
    public function buildFilterQuery(DoctorFilterDTO $filters, array $relations = []): Builder
    {
        $query = Doctor::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                EloquentFilterHelper::applySearchFilters($search, $nested, ['registration_no']);
                $nested->orWhereHas('user', function (Builder $userQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $userQuery, ['name', 'email']);
                });
            });
        }

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'department_id' => $filters->departmentId,
            'status' => $filters->status?->value,
        ]);

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'created_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @return Collection<int, Doctor>
     */
    public function listAll(): Collection
    {
        return Doctor::query()->with(['user', 'department', 'schedules'])->orderBy('id')->get();
    }

    /**
     * @return Collection<int, User>
     */
    public function linkableUsers(?int $includeUserId = null): Collection
    {
        return User::query()
            ->where(function (Builder $query) use ($includeUserId): void {
                $query->whereDoesntHave('doctor');

                if ($includeUserId !== null) {
                    $query->orWhere('id', $includeUserId);
                }
            })
            ->orderBy('name')
            ->get();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Doctor
    {
        return Doctor::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Doctor
    {
        return Doctor::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Doctor $doctor, array $data): Doctor
    {
        $doctor->update($data);

        return $doctor->refresh();
    }

    public function hasAppointments(int $doctorId): bool
    {
        return Appointment::query()->where('doctor_id', $doctorId)->exists();
    }

    public function hasReferencedSlots(int $doctorId): bool
    {
        $slotIds = DoctorSlot::query()->where('doctor_id', $doctorId)->select('id');

        $usedInAppointments = Appointment::query()
            ->where(function (Builder $query) use ($slotIds): void {
                $query->whereIn('slot_id', $slotIds)->orWhereIn('active_slot_id', $slotIds);
            })
            ->exists();

        if ($usedInAppointments) {
            return true;
        }

        return AppointmentHistory::query()
            ->where(function (Builder $query) use ($slotIds): void {
                $query->whereIn('old_slot_id', $slotIds)->orWhereIn('new_slot_id', $slotIds);
            })
            ->exists();
    }

    public function deleteUnreferencedDependents(int $doctorId): void
    {
        DoctorSlot::query()->where('doctor_id', $doctorId)->delete();
        DoctorLeave::query()->where('doctor_id', $doctorId)->delete();
        DoctorSchedule::query()->where('doctor_id', $doctorId)->delete();
    }

    public function delete(Doctor $doctor): bool
    {
        return (bool) $doctor->delete();
    }
}
