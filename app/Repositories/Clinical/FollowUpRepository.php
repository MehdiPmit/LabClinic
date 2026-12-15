<?php

namespace App\Repositories\Clinical;

use App\DTOs\Clinical\FollowUpFilterDTO;
use App\Enums\FollowUpStatus;
use App\Helpers\EloquentFilterHelper;
use App\Models\FollowUp;
use App\Repositories\Contracts\FollowUpRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class FollowUpRepository implements FollowUpRepositoryInterface
{
    private const ORDERABLE = ['visit_date', 'status', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, FollowUp>
     */
    public function paginate(FollowUpFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<FollowUp>
     */
    public function buildFilterQuery(FollowUpFilterDTO $filters, array $relations = []): Builder
    {
        $query = FollowUp::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                EloquentFilterHelper::applySearchFilters($search, $nested, ['notes']);
                $nested->orWhereHas('consultation.appointment.patient', function (Builder $patientQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $patientQuery, ['name', 'patient_no']);
                });
            });
        }

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'consultation_id' => $filters->consultationId,
            'status' => $filters->status?->value,
        ]);

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'visit_date';
        $orderDirection = strtolower($filters->orderDirection) === 'desc' ? 'desc' : 'asc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @return Collection<int, FollowUp>
     */
    public function listForSelect(int $limit = 100): Collection
    {
        return FollowUp::query()
            ->with(['consultation.appointment.patient', 'consultation.appointment.doctor.user'])
            ->orderByDesc('visit_date')
            ->limit($limit)
            ->get();
    }

    /**
     * @return array<int, array{id: int, patient_id: int, visit_date: string, notes: ?string}>
     */
    public function listPendingSummary(): array
    {
        $rows = FollowUp::query()
            ->with('consultation.appointment')
            ->where('status', FollowUpStatus::PENDING->value)
            ->orderBy('visit_date')
            ->get();

        $summary = [];

        foreach ($rows as $row) {
            $summary[] = [
                'id' => (int) $row->id,
                'patient_id' => (int) $row->consultation->appointment->patient_id,
                'visit_date' => $row->visit_date->toDateString(),
                'notes' => $row->notes,
            ];
        }

        return $summary;
    }

    public function completePendingForPatient(int $patientId): int
    {
        return FollowUp::query()
            ->where('status', FollowUpStatus::PENDING->value)
            ->whereHas('consultation.appointment', function (Builder $query) use ($patientId): void {
                $query->where('patient_id', $patientId);
            })
            ->update(['status' => FollowUpStatus::COMPLETED->value]);
    }

    public function findPendingByConsultationId(int $consultationId): ?FollowUp
    {
        return FollowUp::query()
            ->where('consultation_id', $consultationId)
            ->where('status', FollowUpStatus::PENDING->value)
            ->orderByDesc('id')
            ->first();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?FollowUp
    {
        return FollowUp::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): FollowUp
    {
        return FollowUp::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(FollowUp $followUp, array $data): FollowUp
    {
        $followUp->update($data);

        return $followUp->refresh();
    }

    public function delete(FollowUp $followUp): bool
    {
        return (bool) $followUp->delete();
    }
}
