<?php

namespace App\Repositories\Appointment;

use App\Models\AppointmentHistory;
use App\Repositories\Contracts\AppointmentHistoryRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class AppointmentHistoryRepository implements AppointmentHistoryRepositoryInterface
{
    /**
     * @return Collection<int, AppointmentHistory>
     */
    public function forAppointment(int $appointmentId): Collection
    {
        return AppointmentHistory::query()
            ->with(['oldSlot', 'newSlot', 'changer'])
            ->where('appointment_id', $appointmentId)
            ->orderByDesc('id')
            ->get();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): AppointmentHistory
    {
        return AppointmentHistory::query()->create($data);
    }
}
