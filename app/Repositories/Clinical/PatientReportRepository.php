<?php

namespace App\Repositories\Clinical;

use App\DTOs\Clinical\PatientReportFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\PatientReport;
use App\Repositories\Contracts\PatientReportRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class PatientReportRepository implements PatientReportRepositoryInterface
{
    private const ORDERABLE = ['title', 'report_date', 'shared_at', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, PatientReport>
     */
    public function paginate(PatientReportFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<PatientReport>
     */
    public function buildFilterQuery(PatientReportFilterDTO $filters, array $relations = []): Builder
    {
        $query = PatientReport::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                EloquentFilterHelper::applySearchFilters($search, $nested, ['title', 'mime_type']);
                $nested->orWhereHas('patient', function (Builder $patientQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $patientQuery, ['name', 'patient_no']);
                });
            });
        }

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'patient_id' => $filters->patientId,
            'consultation_id' => $filters->consultationId,
        ]);

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'report_date';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @param  array<int, int>  $patientIds
     * @return Collection<int, PatientReport>
     */
    public function listByPatientIds(array $patientIds): Collection
    {
        if ($patientIds === []) {
            return new Collection;
        }

        return PatientReport::query()
            ->with([
                'consultation.appointment.doctor.user',
                'uploader',
            ])
            ->whereIn('patient_id', $patientIds)
            ->orderByDesc('report_date')
            ->orderByDesc('id')
            ->get();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?PatientReport
    {
        return PatientReport::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): PatientReport
    {
        return PatientReport::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(PatientReport $report, array $data): PatientReport
    {
        $report->update($data);

        return $report->refresh();
    }

    public function delete(PatientReport $report): bool
    {
        return (bool) $report->delete();
    }
}
