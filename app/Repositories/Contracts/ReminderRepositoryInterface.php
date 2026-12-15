<?php

namespace App\Repositories\Contracts;

use App\DTOs\Reminder\ReminderFilterDTO;
use App\Models\Appointment;
use App\Models\FollowUp;
use App\Models\MedicationTime;
use App\Models\Reminder;
use Carbon\CarbonInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

interface ReminderRepositoryInterface
{
    /**
     * @param  array<int, string>  $relations
     * @return LengthAwarePaginator<int, Reminder>
     */
    public function paginate(ReminderFilterDTO $filters, int $perPage = 15, array $relations = []): LengthAwarePaginator;

    /**
     * @param  array<int, string>  $relations
     * @return Builder<Reminder>
     */
    public function buildFilterQuery(ReminderFilterDTO $filters, array $relations = []): Builder;

    /**
     * @param  array<int, string>  $relations
     */
    public function findById(int|string $id, array $relations = []): ?Reminder;

    public function findByDedupeKey(string $dedupeKey): ?Reminder;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Reminder;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Reminder $reminder, array $data): Reminder;

    public function delete(Reminder $reminder): bool;

    /**
     * @return Collection<int, Reminder>
     */
    public function duePending(CarbonInterface $asOf, int $limit = 100): Collection;

    /**
     * @return Collection<int, Appointment>
     */
    public function upcomingConfirmedAppointments(CarbonInterface $from, CarbonInterface $to): Collection;

    /**
     * @return Collection<int, FollowUp>
     */
    public function upcomingPendingFollowUps(CarbonInterface $fromDate, CarbonInterface $toDate): Collection;

    /**
     * @return Collection<int, MedicationTime>
     */
    public function activeMedicationTimes(CarbonInterface $onDate): Collection;
}
