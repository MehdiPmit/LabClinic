<?php

namespace Database\Factories;

use App\Enums\DoctorSlotStatus;
use App\Models\Doctor;
use App\Models\DoctorSlot;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<DoctorSlot>
 */
class DoctorSlotFactory extends Factory
{
    public function definition(): array
    {
        $starts = now()->addDay()->startOfHour()->addMinutes(fake()->unique()->numberBetween(1, 500) * 15);

        return [
            'doctor_id' => Doctor::factory(),
            'starts_at' => $starts,
            'ends_at' => $starts->copy()->addMinutes(15),
            'status' => DoctorSlotStatus::AVAILABLE,
        ];
    }
}
