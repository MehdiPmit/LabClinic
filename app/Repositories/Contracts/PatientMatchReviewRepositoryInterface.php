<?php

namespace App\Repositories\Contracts;

use App\DTOs\Patient\PatientMatchReviewFilterDTO;
use App\Models\PatientMatchReview;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

interface PatientMatchReviewRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, PatientMatchReview>
     */
    public function paginate(PatientMatchReviewFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<PatientMatchReview>
     */
    public function buildFilterQuery(PatientMatchReviewFilterDTO $filters, array $relations = []): Builder;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?PatientMatchReview;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): PatientMatchReview;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(PatientMatchReview $review, array $data): PatientMatchReview;

    public function delete(PatientMatchReview $review): bool;
}
