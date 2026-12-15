<?php

namespace App\Repositories\Patient;

use App\DTOs\Patient\PatientMatchReviewFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\PatientMatchReview;
use App\Repositories\Contracts\PatientMatchReviewRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class PatientMatchReviewRepository implements PatientMatchReviewRepositoryInterface
{
    /**
     * Columns that list endpoints may sort by.
     *
     * @var list<string>
     */
    private const ORDERABLE = ['decision', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, PatientMatchReview>
     */
    public function paginate(PatientMatchReviewFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<PatientMatchReview>
     */
    public function buildFilterQuery(PatientMatchReviewFilterDTO $filters, array $relations = []): Builder
    {
        $query = PatientMatchReview::query()->with($relations);

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'patient_id' => $filters->patientId,
            'decision' => $filters->decision?->value,
        ]);

        if ($filters->search !== null && $filters->search !== '') {
            $search = mb_strtolower($filters->search);

            $query->where(function (Builder $nested) use ($search): void {
                $nested->whereHas('patient', function (Builder $patientQuery) use ($search): void {
                    $patientQuery->where(function (Builder $q) use ($search): void {
                        $q->whereRaw('LOWER(patient_no) LIKE ?', ["%{$search}%"])
                            ->orWhereRaw('LOWER(name) LIKE ?', ["%{$search}%"])
                            ->orWhereRaw('LOWER(phone) LIKE ?', ["%{$search}%"]);
                    });
                })->orWhereHas('candidate', function (Builder $candidateQuery) use ($search): void {
                    $candidateQuery->where(function (Builder $q) use ($search): void {
                        $q->whereRaw('LOWER(patient_no) LIKE ?', ["%{$search}%"])
                            ->orWhereRaw('LOWER(name) LIKE ?', ["%{$search}%"])
                            ->orWhereRaw('LOWER(phone) LIKE ?', ["%{$search}%"]);
                    });
                });
            });
        }

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'created_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?PatientMatchReview
    {
        return PatientMatchReview::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): PatientMatchReview
    {
        return PatientMatchReview::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(PatientMatchReview $review, array $data): PatientMatchReview
    {
        $review->update($data);

        return $review->refresh();
    }

    public function delete(PatientMatchReview $review): bool
    {
        return (bool) $review->delete();
    }
}
