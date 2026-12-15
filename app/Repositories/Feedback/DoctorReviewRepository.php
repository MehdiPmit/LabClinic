<?php

namespace App\Repositories\Feedback;

use App\DTOs\Feedback\DoctorReviewFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\DoctorReview;
use App\Repositories\Contracts\DoctorReviewRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class DoctorReviewRepository implements DoctorReviewRepositoryInterface
{
    private const ORDERABLE = ['rating', 'status', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, DoctorReview>
     */
    public function paginate(DoctorReviewFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<DoctorReview>
     */
    public function buildFilterQuery(DoctorReviewFilterDTO $filters, array $relations = []): Builder
    {
        $query = DoctorReview::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                EloquentFilterHelper::applySearchFilters($search, $nested, ['comment']);
                $nested->orWhereHas('appointment.patient', function (Builder $patientQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $patientQuery, ['name', 'patient_no']);
                })->orWhereHas('appointment.doctor.user', function (Builder $doctorQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $doctorQuery, ['name']);
                });
            });
        }

        if ($filters->doctorId !== null) {
            $doctorId = $filters->doctorId;
            $query->whereHas('appointment', function (Builder $apptQuery) use ($doctorId): void {
                $apptQuery->where('doctor_id', $doctorId);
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
            'rating' => $filters->rating,
        ]);

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'created_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?DoctorReview
    {
        return DoctorReview::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): DoctorReview
    {
        return DoctorReview::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(DoctorReview $review, array $data): DoctorReview
    {
        $review->update($data);

        return $review->refresh();
    }

    public function delete(DoctorReview $review): bool
    {
        return (bool) $review->delete();
    }
}
