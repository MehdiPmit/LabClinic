<?php

namespace App\Repositories\Contracts;

use App\DTOs\Clinical\FollowUpFilterDTO;
use App\Models\FollowUp;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface FollowUpRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, FollowUp>
     */
    public function paginate(FollowUpFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<FollowUp>
     */
    public function buildFilterQuery(FollowUpFilterDTO $filters, array $relations = []): Builder;

    /**
     * @return Collection<int, FollowUp>
     */
    public function listForSelect(int $limit = 100): Collection;

    /**
     * Pending follow-ups indexed by patient context for desk alerts.
     *
     * @return array<int, array{id: int, patient_id: int, visit_date: string, notes: ?string}>
     */
    public function listPendingSummary(): array;

    public function completePendingForPatient(int $patientId): int;

    public function findPendingByConsultationId(int $consultationId): ?FollowUp;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?FollowUp;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): FollowUp;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(FollowUp $followUp, array $data): FollowUp;

    public function delete(FollowUp $followUp): bool;
}
