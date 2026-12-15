<?php

namespace Database\Factories;

use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\AppointmentHistory;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AppointmentHistory>
 */
class AppointmentHistoryFactory extends Factory
{
    public function definition(): array
    {
        return [
            'appointment_id' => Appointment::factory(),
            'old_slot_id' => null,
            'new_slot_id' => null,
            'status' => AppointmentStatus::REQUESTED,
            'reason' => null,
            'changed_by' => User::factory(),
        ];
    }
}
