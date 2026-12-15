<?php

namespace Database\Factories;

use App\Models\MedicationSchedule;
use App\Models\MedicationTime;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MedicationTime>
 */
class MedicationTimeFactory extends Factory
{
    protected $model = MedicationTime::class;

    public function definition(): array
    {
        return [
            'medication_schedule_id' => MedicationSchedule::factory(),
            'taking_time' => fake()->randomElement(['08:00:00', '14:00:00', '20:00:00']),
        ];
    }
}
