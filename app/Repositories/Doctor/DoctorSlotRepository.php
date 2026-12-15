<?php

namespace App\Repositories\Doctor;

use App\DTOs\Doctor\DoctorSlotFilterDTO;
use App\Enums\DoctorSlotStatus;
use App\Helpers\EloquentFilterHelper;
use App\Models\Appointment;
use App\Models\AppointmentHistory;
use App\Models\DoctorSlot;
use App\Repositories\Contracts\DoctorSlotRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class DoctorSlotRepository implements DoctorSlotRepositoryInterface
{
    private const ORDERABLE = ['starts_at', 'ends_at', 'status', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, DoctorSlot>
     */
    public function paginate(DoctorSlotFilterDTO $filters, int $perPage = 20, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<DoctorSlot>
     */
    public function buildFilterQuery(DoctorSlotFilterDTO $filters, array $relations = []): Builder
    {
        $query = DoctorSlot::query()->with($relations);

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'doctor_id' => $filters->doctorId,
            'status' => $filters->status?->value,
        ]);

        if ($filters->fromDate !== null && $filters->toDate !== null) {
            $query = EloquentFilterHelper::applyDateRangeFilter($query, 'starts_at', $filters->fromDate, $filters->toDate);
        } elseif ($filters->fromDate !== null) {
            $query->whereDate('starts_at', '>=', $filters->fromDate);
        } elseif ($filters->toDate !== null) {
            $query->whereDate('starts_at', '<=', $filters->toDate);
        }

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'starts_at';
        $orderDirection = strtolower($filters->orderDirection) === 'desc' ? 'desc' : 'asc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @return Collection<int, DoctorSlot>
     */
    public function availableSlots(?int $doctorId = null): Collection
    {
        $query = DoctorSlot::query()
            ->with(['doctor.user'])
            ->where('status', DoctorSlotStatus::AVAILABLE->value);

        if ($doctorId !== null) {
            $query->where('doctor_id', $doctorId);
        }

        return $query->orderBy('starts_at')->limit(200)->get();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?DoctorSlot
    {
        return DoctorSlot::query()->with($relations)->find($id);
    }

    public function findByIdForUpdate(int|string $id): ?DoctorSlot
    {
        return DoctorSlot::query()->lockForUpdate()->find($id);
    }

    public function existsForDoctorStart(int $doctorId, string $startsAt): bool
    {
        return DoctorSlot::query()
            ->where('doctor_id', $doctorId)
            ->where('starts_at', $startsAt)
            ->exists();
    }

    public function hasAppointmentReferences(int $slotId): bool
    {
        $usedInAppointments = Appointment::query()
            ->where(function (Builder $query) use ($slotId): void {
                $query->where('slot_id', $slotId)->orWhere('active_slot_id', $slotId);
            })
            ->exists();

        if ($usedInAppointments) {
            return true;
        }

        return AppointmentHistory::query()
            ->where(function (Builder $query) use ($slotId): void {
                $query->where('old_slot_id', $slotId)->orWhere('new_slot_id', $slotId);
            })
            ->exists();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): DoctorSlot
    {
        return DoctorSlot::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(DoctorSlot $slot, array $data): DoctorSlot
    {
        $slot->update($data);

        return $slot->refresh();
    }

    public function delete(DoctorSlot $slot): bool
    {
        return (bool) $slot->delete();
    }
}
