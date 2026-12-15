<?php

namespace Database\Factories;

use App\Enums\PrescriptionStatus;
use App\Models\Consultation;
use App\Models\Prescription;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Prescription>
 */
class PrescriptionFactory extends Factory
{
    public function definition(): array
    {
        return [
            'consultation_id' => Consultation::factory(),
            'prescription_no' => 'RX-'.fake()->unique()->numerify('######'),
            'issued_at' => now(),
            'status' => PrescriptionStatus::ISSUED,
            'shared_at' => null,
        ];
    }
}
