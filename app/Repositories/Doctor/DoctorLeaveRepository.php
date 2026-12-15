<?php

namespace App\Repositories\Doctor;

use App\Models\DoctorLeave;
use App\Repositories\Contracts\DoctorLeaveRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class DoctorLeaveRepository implements DoctorLeaveRepositoryInterface
{
    /**
     * @return Collection<int, DoctorLeave>
     */
    public function listByDoctor(?int $doctorId = null): Collection
    {
        $query = DoctorLeave::query()->with(['doctor.user', 'doctor.department']);

        if ($doctorId !== null) {
            $query->where('doctor_id', $doctorId);
        }

        return $query->orderByDesc('starts_at')->get();
    }

    /**
     * @return Collection<int, DoctorLeave>
     */
    public function overlappingForDoctor(int $doctorId, string $startsAt, string $endsAt): Collection
    {
        return DoctorLeave::query()
            ->where('doctor_id', $doctorId)
            ->where('starts_at', '<', $endsAt)
            ->where('ends_at', '>', $startsAt)
            ->get();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?DoctorLeave
    {
        return DoctorLeave::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): DoctorLeave
    {
        return DoctorLeave::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(DoctorLeave $leave, array $data): DoctorLeave
    {
        $leave->update($data);

        return $leave->refresh();
    }

    public function delete(DoctorLeave $leave): bool
    {
        return (bool) $leave->delete();
    }
}
