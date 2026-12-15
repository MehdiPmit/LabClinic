<?php

namespace Database\Factories;

use App\Models\Appointment;
use App\Models\Consultation;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Consultation>
 */
class ConsultationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'appointment_id' => Appointment::factory(),
            'symptoms' => fake()->sentence(),
            'observations' => fake()->sentence(),
            'diagnosis' => fake()->sentence(3),
            'treatment_notes' => fake()->sentence(),
            'completed_at' => null,
        ];
    }
}
