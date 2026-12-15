<?php

namespace App\Repositories\Contracts;

use App\DTOs\Patient\PatientFilterDTO;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface PatientRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Patient>
     */
    public function paginate(PatientFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Patient>
     */
    public function buildFilterQuery(PatientFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, Patient>
     */
    public function listAll(): Collection;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Patient;

    public function findByPhone(string $phone): ?Patient;

    /**
     * Find existing patients matching the given phone or similar name.
     *
     * @return Collection<int, Patient>
     */
    public function findPotentialMatches(string $phone, string $name, ?int $excludeId = null, int $limit = 10): Collection;

    /**
     * Return users available to link to a patient record.
     *
     * @return Collection<int, User>
     */
    public function linkableUsers(): Collection;

    /**
     * Summary counts for the patient directory KPI header.
     *
     * @return array{total_patients: int, today_registered: int, this_month: int, with_consultations: int}
     */
    public function deskStats(): array;

    /**
     * Generate the next unique patient number.
     */
    public function nextPatientNumber(): string;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Patient;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Patient $patient, array $data): Patient;

    public function delete(Patient $patient): bool;
}
