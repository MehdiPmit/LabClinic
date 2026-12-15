<?php

namespace App\Repositories\Doctor;

use App\Models\DoctorSchedule;
use App\Repositories\Contracts\DoctorScheduleRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class DoctorScheduleRepository implements DoctorScheduleRepositoryInterface
{
    /**
     * @return Collection<int, DoctorSchedule>
     */
    public function listByDoctor(?int $doctorId = null): Collection
    {
        $query = DoctorSchedule::query()->with(['doctor.user', 'doctor.department']);

        if ($doctorId !== null) {
            $query->where('doctor_id', $doctorId);
        }

        return $query->orderBy('doctor_id')->orderBy('weekday')->orderBy('start_time')->get();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?DoctorSchedule
    {
        return DoctorSchedule::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): DoctorSchedule
    {
        return DoctorSchedule::query()->create($data);
    }

    /**
     * @param  array<int, array{weekday: int, start_time: string, end_time: string, slot_minutes: int}>  $schedules
     */
    public function replaceForDoctor(int $doctorId, array $schedules): void
    {
        DoctorSchedule::query()->where('doctor_id', $doctorId)->delete();

        foreach ($schedules as $schedule) {
            DoctorSchedule::query()->create([
                'doctor_id' => $doctorId,
                'weekday' => $schedule['weekday'],
                'start_time' => $schedule['start_time'],
                'end_time' => $schedule['end_time'],
                'slot_minutes' => $schedule['slot_minutes'],
            ]);
        }
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(DoctorSchedule $schedule, array $data): DoctorSchedule
    {
        $schedule->update($data);

        return $schedule->refresh();
    }

    public function delete(DoctorSchedule $schedule): bool
    {
        return (bool) $schedule->delete();
    }
}
