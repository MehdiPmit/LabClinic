<?php

namespace App\Repositories\Contracts;

use App\DTOs\Clinical\PatientReportFilterDTO;
use App\Models\PatientReport;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface PatientReportRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, PatientReport>
     */
    public function paginate(PatientReportFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<PatientReport>
     */
    public function buildFilterQuery(PatientReportFilterDTO $filters, array $relations = []): Builder;

    /**
     * @param  array<int, int>  $patientIds
     * @return Collection<int, PatientReport>
     */
    public function listByPatientIds(array $patientIds): Collection;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?PatientReport;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): PatientReport;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(PatientReport $report, array $data): PatientReport;

    public function delete(PatientReport $report): bool;
}
