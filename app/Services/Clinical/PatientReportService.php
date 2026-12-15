<?php

namespace App\Services\Clinical;

use App\DTOs\Clinical\PatientReportDTO;
use App\DTOs\Clinical\PatientReportFilterDTO;
use App\Models\PatientReport;
use App\Repositories\Contracts\PatientReportRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PatientReportService
{
    public function __construct(
        protected PatientReportRepositoryInterface $reports,
    ) {}

    /**
     * @return LengthAwarePaginator<int, PatientReport>
     */
    public function paginate(PatientReportFilterDTO $filters): LengthAwarePaginator
    {
        return $this->reports->paginate($filters, $filters->perPage, [
            'patient',
            'consultation.appointment',
            'uploader',
        ]);
    }

    public function create(PatientReportDTO $dto): PatientReport
    {
        return DB::transaction(function () use ($dto): PatientReport {
            $data = $dto->toArray();
            $data['uploaded_by'] = (int) auth()->id();

            if ($dto->file !== null) {
                $path = Storage::disk('local')->putFile('patient-reports', $dto->file);
                $data['storage_key'] = $path;
                $data['mime_type'] = $dto->file->getMimeType() ?? $dto->file->getClientMimeType();
            }

            return $this->reports->create($data)->load(['patient', 'consultation', 'uploader']);
        });
    }

    public function update(PatientReport $report, PatientReportDTO $dto): PatientReport
    {
        return DB::transaction(function () use ($report, $dto): PatientReport {
            $data = $dto->toArray();

            if ($dto->file !== null) {
                $path = Storage::disk('local')->putFile('patient-reports', $dto->file);
                $data['storage_key'] = $path;
                $data['mime_type'] = $dto->file->getMimeType() ?? $dto->file->getClientMimeType();
            } else {
                $data['storage_key'] ??= $report->storage_key;
                $data['mime_type'] ??= $report->mime_type;
            }

            return $this->reports->update($report, $data)->load(['patient', 'consultation', 'uploader']);
        });
    }

    public function delete(PatientReport $report): bool
    {
        return DB::transaction(fn (): bool => $this->reports->delete($report));
    }
}
