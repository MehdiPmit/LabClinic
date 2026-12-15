<?php

namespace Database\Factories;

use App\Enums\MedicineStatus;
use App\Models\Medicine;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Medicine>
 */
class MedicineFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->word().' 500mg',
            'information_url' => fake()->url(),
            'status' => MedicineStatus::ACTIVE,
        ];
    }
}
