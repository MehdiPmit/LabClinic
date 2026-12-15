<?php

namespace App\Repositories\Contracts;

use App\Models\DoctorLeave;
use Illuminate\Database\Eloquent\Collection;

interface DoctorLeaveRepositoryInterface
{
    /**
     * @return Collection<int, DoctorLeave>
     */
    public function listByDoctor(?int $doctorId = null): Collection;

    /**
     * @return Collection<int, DoctorLeave>
     */
    public function overlappingForDoctor(int $doctorId, string $startsAt, string $endsAt): Collection;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?DoctorLeave;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): DoctorLeave;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(DoctorLeave $leave, array $data): DoctorLeave;

    public function delete(DoctorLeave $leave): bool;
}
