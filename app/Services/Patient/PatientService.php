<?php

namespace App\Services\Patient;

use App\DTOs\Patient\PatientDTO;
use App\DTOs\Patient\PatientFilterDTO;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\Patient;
use App\Models\User;
use App\Repositories\Contracts\PatientRepositoryInterface;
use App\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PatientService
{
    public function __construct(
        protected PatientRepositoryInterface $patients,
        protected UserRepositoryInterface $users,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Patient>
     */
    public function paginate(PatientFilterDTO $filters): LengthAwarePaginator
    {
        return $this->patients->paginate($filters, $filters->perPage, [
            'user',
            'creator',
            'matchReviews.candidate',
            'matchReviews.reviewer',
        ]);
    }

    /**
     * @return Collection<int, Patient>
     */
    public function listAll(): Collection
    {
        return $this->patients->listAll();
    }

    public function find(int $id): ?Patient
    {
        return $this->patients->findById($id, [
            'user',
            'creator',
            'matchReviews.candidate',
            'matchReviews.reviewer',
        ]);
    }

    /**
     * Find existing patient records matching the given phone or similar name.
     *
     * @return Collection<int, Patient>
     */
    public function findPotentialMatches(string $phone, string $name, ?int $excludeId = null): Collection
    {
        return $this->patients->findPotentialMatches($phone, $name, $excludeId);
    }

    /**
     * Users available to link to a patient account.
     *
     * @return Collection<int, User>
     */
    public function linkableUsers(): Collection
    {
        return $this->patients->linkableUsers();
    }

    /**
     * @return array{total_patients: int, today_registered: int, this_month: int, with_consultations: int}
     */
    public function deskStats(): array
    {
        return $this->patients->deskStats();
    }

    public function nextPatientNumber(): string
    {
        return $this->patients->nextPatientNumber();
    }

    /**
     * Create a patient record and auto-generate a patient number when omitted.
     */
    public function create(PatientDTO $dto): Patient
    {
        return DB::transaction(function () use ($dto): Patient {
            $userId = $this->resolvePatientUserId($dto);
            $data = $dto->toArray($userId);
            $data['patient_no'] ??= $this->patients->nextPatientNumber();
            $data['created_by'] = (int) auth()->id();

            return $this->patients->create($data);
        });
    }

    /**
     * Update an existing patient record.
     */
    public function update(Patient $patient, PatientDTO $dto): Patient
    {
        return DB::transaction(function () use ($patient, $dto): Patient {
            $userId = $this->resolvePatientUserId($dto);
            $data = $dto->toArray($userId);

            if (! array_key_exists('patient_no', $data)) {
                $data['patient_no'] = $patient->patient_no;
            }

            return $this->patients->update($patient, $data);
        });
    }

    private function resolvePatientUserId(PatientDTO $dto): ?int
    {
        if ($dto->accountMode === 'none') {
            return null;
        }

        if ($dto->accountMode === 'create' && $dto->loginEmail !== null) {
            $user = $this->users->create([
                'name' => $dto->name,
                'email' => $dto->loginEmail,
                'password' => $dto->loginPassword ?? Str::password(16),
                'status' => UserStatus::ACTIVE,
                'email_verified_at' => now(),
                'created_by' => auth()->id(),
                'updated_by' => auth()->id(),
            ]);

            $this->users->assignRoles($user, [UserRole::PATIENT->value]);

            return $user->id;
        }

        if ($dto->userId !== null) {
            $user = $this->users->findById($dto->userId);

            if ($user !== null && ! $user->hasRole(UserRole::PATIENT->value)) {
                $user->assignRole(UserRole::PATIENT->value);
            }
        }

        return $dto->userId;
    }

    public function delete(Patient $patient): bool
    {
        return DB::transaction(fn (): bool => $this->patients->delete($patient));
    }
}
