<?php

namespace App\Repositories\Contracts;

use App\DTOs\Feedback\DoctorReviewFilterDTO;
use App\Models\DoctorReview;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

interface DoctorReviewRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, DoctorReview>
     */
    public function paginate(DoctorReviewFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<DoctorReview>
     */
    public function buildFilterQuery(DoctorReviewFilterDTO $filters, array $relations = []): Builder;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?DoctorReview;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): DoctorReview;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(DoctorReview $review, array $data): DoctorReview;

    public function delete(DoctorReview $review): bool;
}
