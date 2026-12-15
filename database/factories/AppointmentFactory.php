<?php

namespace Database\Factories;

use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Appointment>
 */
class AppointmentFactory extends Factory
{
    public function definition(): array
    {
        return [
            'patient_id' => Patient::factory(),
            'doctor_id' => Doctor::factory(),
            'slot_id' => null,
            'active_slot_id' => null,
            'status' => AppointmentStatus::REQUESTED,
            'requested_at' => now(),
            'booked_fee' => '500.00',
            'checked_in_at' => null,
            'queue_no' => null,
            'created_by' => User::factory(),
        ];
    }
}
