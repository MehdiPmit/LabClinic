<?php

namespace App\Repositories\Clinical;

use App\DTOs\Clinical\ConsultationFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\Consultation;
use App\Repositories\Contracts\ConsultationRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class ConsultationRepository implements ConsultationRepositoryInterface
{
    private const ORDERABLE = ['completed_at', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Consultation>
     */
    public function paginate(ConsultationFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Consultation>
     */
    public function buildFilterQuery(ConsultationFilterDTO $filters, array $relations = []): Builder
    {
        $query = Consultation::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                EloquentFilterHelper::applySearchFilters($search, $nested, ['diagnosis', 'symptoms']);
                $nested->orWhereHas('appointment.patient', function (Builder $patientQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $patientQuery, ['name', 'patient_no']);
                });
            });
        }

        if ($filters->appointmentId !== null) {
            $query->where('appointment_id', $filters->appointmentId);
        }

        if ($filters->patientId !== null) {
            $patientId = $filters->patientId;
            $query->whereHas('appointment', function (Builder $apptQuery) use ($patientId): void {
                $apptQuery->where('patient_id', $patientId);
            });
        }

        if ($filters->completed === true) {
            $query->whereNotNull('completed_at');
        } elseif ($filters->completed === false) {
            $query->whereNull('completed_at');
        }

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'created_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @return Collection<int, Consultation>
     */
    public function listForSelect(): Collection
    {
        return Consultation::query()
            ->with(['appointment.patient', 'appointment.doctor.user'])
            ->orderByDesc('id')
            ->limit(200)
            ->get();
    }

    /**
     * @param  array<int, int>  $patientIds
     * @return Collection<int, Consultation>
     */
    public function listByPatientIds(array $patientIds): Collection
    {
        if ($patientIds === []) {
            return new Collection;
        }

        return Consultation::query()
            ->with([
                'appointment.doctor.user',
                'appointment.doctor.department',
                'prescriptions.items.medicine',
                'prescriptions.items.medicationSchedules.times',
                'followUps',
                'patientReports.uploader',
            ])
            ->whereHas('appointment', function (Builder $query) use ($patientIds): void {
                $query->whereIn('patient_id', $patientIds);
            })
            ->orderByDesc('id')
            ->get();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Consultation
    {
        return Consultation::query()->with($relations)->find($id);
    }

    public function findByAppointmentId(int $appointmentId): ?Consultation
    {
        return Consultation::query()
            ->where('appointment_id', $appointmentId)
            ->first();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Consultation
    {
        return Consultation::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Consultation $consultation, array $data): Consultation
    {
        $consultation->update($data);

        return $consultation->refresh();
    }

    public function delete(Consultation $consultation): bool
    {
        return (bool) $consultation->delete();
    }
}
