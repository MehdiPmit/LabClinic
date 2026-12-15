<?php

namespace App\Repositories\Contracts;

use App\Models\AppointmentHistory;
use Illuminate\Database\Eloquent\Collection;

interface AppointmentHistoryRepositoryInterface
{
    /**
     * @return Collection<int, AppointmentHistory>
     */
    public function forAppointment(int $appointmentId): Collection;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): AppointmentHistory;
}
