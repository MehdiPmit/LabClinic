<?php

namespace Database\Factories;

use App\Models\Doctor;
use App\Models\DoctorLeave;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<DoctorLeave>
 */
class DoctorLeaveFactory extends Factory
{
    public function definition(): array
    {
        $starts = now()->addDays(2)->startOfHour();

        return [
            'doctor_id' => Doctor::factory(),
            'starts_at' => $starts,
            'ends_at' => $starts->copy()->addHours(4),
            'reason' => fake()->sentence(),
        ];
    }
}
