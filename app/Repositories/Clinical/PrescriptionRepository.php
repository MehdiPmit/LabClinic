<?php

namespace App\Repositories\Clinical;

use App\DTOs\Clinical\PrescriptionFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\Prescription;
use App\Repositories\Contracts\PrescriptionRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class PrescriptionRepository implements PrescriptionRepositoryInterface
{
    private const ORDERABLE = ['prescription_no', 'issued_at', 'status', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Prescription>
     */
    public function paginate(PrescriptionFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Prescription>
     */
    public function buildFilterQuery(PrescriptionFilterDTO $filters, array $relations = []): Builder
    {
        $query = Prescription::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                EloquentFilterHelper::applySearchFilters($search, $nested, ['prescription_no']);
                $nested->orWhereHas('consultation.appointment.patient', function (Builder $patientQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $patientQuery, ['name', 'patient_no']);
                });
            });
        }

        if ($filters->patientId !== null) {
            $patientId = $filters->patientId;
            $query->whereHas('consultation.appointment', function (Builder $apptQuery) use ($patientId): void {
                $apptQuery->where('patient_id', $patientId);
            });
        }

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'consultation_id' => $filters->consultationId,
            'status' => $filters->status?->value,
        ]);

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'issued_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @return Collection<int, Prescription>
     */
    public function listForSelect(int $limit = 100): Collection
    {
        return Prescription::query()
            ->with(['consultation.appointment.patient', 'consultation.appointment.doctor.user'])
            ->orderByDesc('issued_at')
            ->limit($limit)
            ->get();
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Prescription
    {
        return Prescription::query()->with($relations)->find($id);
    }

    public function nextPrescriptionNumber(): string
    {
        $nextSequence = ((int) Prescription::query()->max('id')) + 1;

        do {
            $candidate = 'RX-'.str_pad((string) $nextSequence, 6, '0', STR_PAD_LEFT);
            $exists = Prescription::query()->where('prescription_no', $candidate)->exists();
            $nextSequence++;
        } while ($exists);

        return $candidate;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Prescription
    {
        return Prescription::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Prescription $prescription, array $data): Prescription
    {
        $prescription->update($data);

        return $prescription->refresh();
    }

    public function deleteItems(Prescription $prescription): void
    {
        $prescription->items()->delete();
    }

    /**
     * @param  array<int, array<string, mixed>>  $items
     */
    public function createItems(Prescription $prescription, array $items): void
    {
        if ($items !== []) {
            $prescription->items()->createMany($items);
        }
    }

    public function delete(Prescription $prescription): bool
    {
        return (bool) $prescription->delete();
    }
}
