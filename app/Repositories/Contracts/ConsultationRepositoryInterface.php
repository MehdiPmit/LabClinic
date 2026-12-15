<?php

namespace App\Repositories\Contracts;

use App\DTOs\Clinical\ConsultationFilterDTO;
use App\Models\Consultation;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface ConsultationRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Consultation>
     */
    public function paginate(ConsultationFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Consultation>
     */
    public function buildFilterQuery(ConsultationFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, Consultation>
     */
    public function listForSelect(): Collection;

    /**
     * @param  array<int, int>  $patientIds
     * @return Collection<int, Consultation>
     */
    public function listByPatientIds(array $patientIds): Collection;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Consultation;

    public function findByAppointmentId(int $appointmentId): ?Consultation;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Consultation;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Consultation $consultation, array $data): Consultation;

    public function delete(Consultation $consultation): bool;
}
