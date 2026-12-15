<?php

namespace Database\Factories;

use App\Enums\PatientMatchDecision;
use App\Models\Patient;
use App\Models\PatientMatchReview;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PatientMatchReview>
 */
class PatientMatchReviewFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'patient_id' => Patient::factory(),
            'candidate_id' => Patient::factory(),
            'decision' => fake()->randomElement(PatientMatchDecision::cases()),
            'reviewed_by' => User::factory(),
        ];
    }
}
