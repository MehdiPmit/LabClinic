<?php

namespace App\Repositories\Contracts;

use App\Models\DoctorSchedule;
use Illuminate\Database\Eloquent\Collection;

interface DoctorScheduleRepositoryInterface
{
    /**
     * @return Collection<int, DoctorSchedule>
     */
    public function listByDoctor(?int $doctorId = null): Collection;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?DoctorSchedule;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): DoctorSchedule;

    /**
     * @param  array<int, array{weekday: int, start_time: string, end_time: string, slot_minutes: int}>  $schedules
     */
    public function replaceForDoctor(int $doctorId, array $schedules): void;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(DoctorSchedule $schedule, array $data): DoctorSchedule;

    public function delete(DoctorSchedule $schedule): bool;
}
