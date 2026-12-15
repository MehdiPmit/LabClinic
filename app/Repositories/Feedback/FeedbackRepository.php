<?php

namespace App\Repositories\Feedback;

use App\DTOs\Feedback\FeedbackFilterDTO;
use App\Helpers\EloquentFilterHelper;
use App\Models\Feedback;
use App\Repositories\Contracts\FeedbackRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class FeedbackRepository implements FeedbackRepositoryInterface
{
    private const ORDERABLE = ['rating', 'reviewed_at', 'created_at'];

    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Feedback>
     */
    public function paginate(FeedbackFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator
    {
        return $this->buildFilterQuery($filters, $relations)->paginate($perPage);
    }

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Feedback>
     */
    public function buildFilterQuery(FeedbackFilterDTO $filters, array $relations = []): Builder
    {
        $query = Feedback::query()->with($relations);

        if ($filters->search !== null) {
            $search = $filters->search;
            $query->where(function (Builder $nested) use ($search): void {
                EloquentFilterHelper::applySearchFilters($search, $nested, ['comment']);
                $nested->orWhereHas('patient', function (Builder $patientQuery) use ($search): void {
                    EloquentFilterHelper::applySearchFilters($search, $patientQuery, ['name', 'patient_no']);
                });
            });
        }

        $query = EloquentFilterHelper::applySelectFilters($query, [
            'patient_id' => $filters->patientId,
            'rating' => $filters->rating,
        ]);

        if ($filters->reviewed === true) {
            $query->whereNotNull('reviewed_at');
        } elseif ($filters->reviewed === false) {
            $query->whereNull('reviewed_at');
        }

        $orderBy = in_array($filters->orderBy, self::ORDERABLE, true) ? $filters->orderBy : 'created_at';
        $orderDirection = strtolower($filters->orderDirection) === 'asc' ? 'asc' : 'desc';

        return $query->orderBy($orderBy, $orderDirection);
    }

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Feedback
    {
        return Feedback::query()->with($relations)->find($id);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Feedback
    {
        return Feedback::query()->create($data);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Feedback $feedback, array $data): Feedback
    {
        $feedback->update($data);

        return $feedback->refresh();
    }

    public function delete(Feedback $feedback): bool
    {
        return (bool) $feedback->delete();
    }
}
