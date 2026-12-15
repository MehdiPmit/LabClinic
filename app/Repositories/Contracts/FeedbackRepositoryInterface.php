<?php

namespace App\Repositories\Contracts;

use App\DTOs\Feedback\FeedbackFilterDTO;
use App\Models\Feedback;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

interface FeedbackRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Feedback>
     */
    public function paginate(FeedbackFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Feedback>
     */
    public function buildFilterQuery(FeedbackFilterDTO $filters, array $relations = []): Builder;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Feedback;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Feedback;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Feedback $feedback, array $data): Feedback;

    public function delete(Feedback $feedback): bool;
}
