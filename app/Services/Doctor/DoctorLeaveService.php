<?php

namespace App\Services\Doctor;

use App\DTOs\Doctor\DoctorLeaveDTO;
use App\Models\DoctorLeave;
use App\Repositories\Contracts\DoctorLeaveRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class DoctorLeaveService
{
    public function __construct(
        protected DoctorLeaveRepositoryInterface $leaves,
    ) {}

    /**
     * @return Collection<int, DoctorLeave>
     */
    public function listByDoctor(?int $doctorId = null): Collection
    {
        return $this->leaves->listByDoctor($doctorId);
    }

    public function create(DoctorLeaveDTO $dto): DoctorLeave
    {
        if ($dto->endsAt <= $dto->startsAt) {
            throw ValidationException::withMessages([
                'ends_at' => __('Leave end time must be after start time.'),
            ]);
        }

        return DB::transaction(
            fn (): DoctorLeave => $this->leaves->create($dto->toArray())->load(['doctor.user']),
        );
    }

    public function update(DoctorLeave $leave, DoctorLeaveDTO $dto): DoctorLeave
    {
        if ($dto->endsAt <= $dto->startsAt) {
            throw ValidationException::withMessages([
                'ends_at' => __('Leave end time must be after start time.'),
            ]);
        }

        return DB::transaction(
            fn (): DoctorLeave => $this->leaves->update($leave, $dto->toArray())->load(['doctor.user']),
        );
    }

    public function delete(DoctorLeave $leave): bool
    {
        return DB::transaction(fn (): bool => $this->leaves->delete($leave));
    }
}
