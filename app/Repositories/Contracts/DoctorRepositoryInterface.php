<?php

namespace App\Repositories\Contracts;

use App\DTOs\Doctor\DoctorFilterDTO;
use App\Models\Doctor;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface DoctorRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Doctor>
     */
    public function paginate(DoctorFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Doctor>
     */
    public function buildFilterQuery(DoctorFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, Doctor>
     */
    public function listAll(): Collection;

    /**
     * @return Collection<int, User>
     */
    public function linkableUsers(?int $includeUserId = null): Collection;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Doctor;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Doctor;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Doctor $doctor, array $data): Doctor;

    public function hasAppointments(int $doctorId): bool;

    public function hasReferencedSlots(int $doctorId): bool;

    public function deleteUnreferencedDependents(int $doctorId): void;

    public function delete(Doctor $doctor): bool;
}
