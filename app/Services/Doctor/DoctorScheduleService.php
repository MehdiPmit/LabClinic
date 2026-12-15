<?php

namespace App\Services\Doctor;

use App\DTOs\Doctor\DoctorScheduleDTO;
use App\Models\DoctorSchedule;
use App\Repositories\Contracts\DoctorScheduleRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class DoctorScheduleService
{
    public function __construct(
        protected DoctorScheduleRepositoryInterface $schedules,
    ) {}

    /**
     * @return Collection<int, DoctorSchedule>
     */
    public function listByDoctor(?int $doctorId = null): Collection
    {
        return $this->schedules->listByDoctor($doctorId);
    }

    public function create(DoctorScheduleDTO $dto): DoctorSchedule
    {
        if ($dto->endTime <= $dto->startTime) {
            throw ValidationException::withMessages([
                'end_time' => __('End time must be after start time.'),
            ]);
        }

        return DB::transaction(
            fn (): DoctorSchedule => $this->schedules->create($dto->toArray())->load(['doctor.user']),
        );
    }

    public function update(DoctorSchedule $schedule, DoctorScheduleDTO $dto): DoctorSchedule
    {
        if ($dto->endTime <= $dto->startTime) {
            throw ValidationException::withMessages([
                'end_time' => __('End time must be after start time.'),
            ]);
        }

        return DB::transaction(
            fn (): DoctorSchedule => $this->schedules->update($schedule, $dto->toArray())->load(['doctor.user']),
        );
    }

    public function delete(DoctorSchedule $schedule): bool
    {
        return DB::transaction(fn (): bool => $this->schedules->delete($schedule));
    }
}
