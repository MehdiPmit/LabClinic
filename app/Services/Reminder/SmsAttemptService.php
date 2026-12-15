<?php

namespace App\Services\Reminder;

use App\DTOs\Reminder\SmsAttemptFilterDTO;
use App\Models\SmsAttempt;
use App\Repositories\Contracts\SmsAttemptRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class SmsAttemptService
{
    public function __construct(
        protected SmsAttemptRepositoryInterface $attempts,
    ) {}

    /**
     * @return LengthAwarePaginator<int, SmsAttempt>
     */
    public function paginate(SmsAttemptFilterDTO $filters): LengthAwarePaginator
    {
        return $this->attempts->paginate($filters, $filters->perPage, [
            'reminder.patient',
        ]);
    }
}
