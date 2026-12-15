<?php

namespace App\Repositories\Feedback;

use App\DTOs\Feedback\ComplaintFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\Complaint;
use App\Repositories\Contracts\ComplaintRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class ComplaintRepository implements ComplaintRepositoryInterface
{
    private const ORDERABLE = ['status', 'resolved_at', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Complaint>
     */
    public function paginate(ComplaintFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Complaint>
     */
    public function buildFilterQuery(ComplaintFilterDTO $filters, array $relations = []): Builder
    {
        $query = Complaint::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                EloquentFilterHelper::applySearchFilters($search, $nested, ['message', 'response']);
                $nested->orWhereHas('appointment.patient', function (Builder $patientQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $patientQuery, ['name', 'patient_no']);
                })->orWhereHas('appointment.doctor.user', function (Builder $doctorQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $doctorQuery, ['name']);
                });
            });
        }

        if ($filters->patientId !== null) {
            $patientId = $filters->patientId;
            $query->whereHas('appointment', function (Builder $apptQuery) use ($patientId): void {
                $apptQuery->where('patient_id', $patientId);
            });
        }

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'status' => $filters->status?->value,
        ]);

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'created_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Complaint
    {
        return Complaint::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Complaint
    {
        return Complaint::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Complaint $complaint, array $data): Complaint
    {
        $complaint->update($data);

        return $complaint->refresh();
    }

    public function delete(Complaint $complaint): bool
    {
        return (bool) $complaint->delete();
    }
}
