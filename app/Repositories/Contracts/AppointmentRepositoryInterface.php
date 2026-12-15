<?php

namespace App\Repositories\Contracts;

use App\DTOs\Appointment\AppointmentFilterDTO;
use App\Models\Appointment;
use App\Models\Patient;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface AppointmentRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Appointment>
     */
    public function paginate(AppointmentFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Appointment>
     */
    public function buildFilterQuery(AppointmentFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, Appointment>
     */
    public function listForSelect(): Collection;

    /**
     * @return Collection<int, Appointment>
     */
    public function todaySerials(): Collection;

    /**
     * @return Collection<int, Appointment>
     */
    public function todayQueue(?int $doctorId = null): Collection;

    /**
     * @return Collection<int, Patient>
     */
    public function listPatients(): Collection;

    public function hasPriorAppointments(int $patientId): bool;

    public function nextQueueNumberForDate(string $date): int;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Appointment;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Appointment;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Appointment $appointment, array $data): Appointment;

    public function delete(Appointment $appointment): bool;
}
