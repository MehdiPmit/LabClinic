<?php

namespace App\Services\Doctor;

use App\DTOs\Doctor\DoctorDTO;
use App\DTOs\Doctor\DoctorFilterDTO;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\Doctor;
use App\Models\User;
use App\Repositories\Contracts\DoctorRepositoryInterface;
use App\Repositories\Contracts\DoctorScheduleRepositoryInterface;
use App\Repositories\Contracts\UserRepositoryInterface;
use DomainException;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class DoctorService
{
    public function __construct(
        protected DoctorRepositoryInterface $doctors,
        protected DoctorScheduleRepositoryInterface $schedules,
        protected UserRepositoryInterface $users,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Doctor>
     */
    public function paginate(DoctorFilterDTO $filters): LengthAwarePaginator
    {
        return $this->doctors->paginate($filters, $filters->perPage, [
            'user',
            'department',
            'schedules',
            'leaves',
        ]);
    }

    /**
     * @return Collection<int, Doctor>
     */
    public function listAll(): Collection
    {
        return $this->doctors->listAll();
    }

    /**
     * @return Collection<int, User>
     */
    public function linkableUsers(?int $includeUserId = null): Collection
    {
        return $this->doctors->linkableUsers($includeUserId);
    }

    public function create(DoctorDTO $dto): Doctor
    {
        return DB::transaction(function () use ($dto): Doctor {
            $userId = $dto->userId;

            if ($dto->accountMode === 'create' && $dto->name !== null && $dto->email !== null) {
                $user = $this->users->create([
                    'name' => $dto->name,
                    'email' => $dto->email,
                    'password' => $dto->password ?? Str::password(16),
                    'status' => UserStatus::ACTIVE,
                    'email_verified_at' => now(),
                    'created_by' => auth()->id(),
                    'updated_by' => auth()->id(),
                ]);

                $this->users->assignRoles($user, [UserRole::DOCTOR->value]);
                $userId = $user->id;
            }

            $doctor = $this->doctors->create($dto->toArray($userId));

            if ($dto->schedules !== null) {
                $this->schedules->replaceForDoctor($doctor->id, $dto->schedules);
            }

            return $doctor->load(['user', 'department', 'schedules', 'leaves']);
        });
    }

    public function update(Doctor $doctor, DoctorDTO $dto): Doctor
    {
        return DB::transaction(function () use ($doctor, $dto): Doctor {
            $userId = $dto->userId ?? $doctor->user_id;
            $user = $this->users->findById($userId);

            if ($user !== null) {
                $userData = [
                    'updated_by' => auth()->id(),
                ];

                if ($dto->name !== null) {
                    $userData['name'] = $dto->name;
                }

                if ($dto->email !== null) {
                    $userData['email'] = $dto->email;
                }

                if ($dto->password !== null) {
                    $userData['password'] = $dto->password;
                }

                if (count($userData) > 1) {
                    $this->users->update($user, $userData);
                }
            }

            $updated = $this->doctors->update(
                $doctor,
                $dto->toArray($userId),
            );

            if ($dto->schedules !== null) {
                $this->schedules->replaceForDoctor($updated->id, $dto->schedules);
            }

            return $updated->load(['user', 'department', 'schedules', 'leaves']);
        });
    }

    public function delete(Doctor $doctor): bool
    {
        return DB::transaction(function () use ($doctor): bool {
            if ($this->doctors->hasAppointments($doctor->id) || $this->doctors->hasReferencedSlots($doctor->id)) {
                throw new DomainException(
                    __('Cannot delete a doctor with existing appointments or booking history. Set their status to Inactive instead.'),
                );
            }

            $this->doctors->deleteUnreferencedDependents($doctor->id);

            return $this->doctors->delete($doctor);
        });
    }
}
