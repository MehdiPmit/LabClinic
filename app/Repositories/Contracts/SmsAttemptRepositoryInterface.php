<?php

namespace App\Repositories\Contracts;

use App\DTOs\Reminder\SmsAttemptFilterDTO;
use App\Models\SmsAttempt;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

interface SmsAttemptRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, SmsAttempt>
     */
    public function paginate(SmsAttemptFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<SmsAttempt>
     */
    public function buildFilterQuery(SmsAttemptFilterDTO $filters, array $relations = []): Builder;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): SmsAttempt;
}
