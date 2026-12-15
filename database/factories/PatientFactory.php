<?php

namespace Database\Factories;

use App\Enums\BloodGroup;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Patient>
 */
class PatientFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => null,
            'patient_no' => 'PAT-'.strtoupper(fake()->unique()->bothify('######')),
            'name' => fake()->name(),
            'phone' => fake()->numerify('01#########'),
            'birth_date' => fake()->date('Y-m-d', '-18 years'),
            'reported_age' => fake()->numberBetween(18, 80),
            'address' => fake()->address(),
            'blood_group' => fake()->randomElement(BloodGroup::cases()),
            'health_notes' => fake()->optional()->sentence(),
            'created_by' => User::factory(),
        ];
    }

    /**
     * Link a user account to the patient.
     */
    public function withUser(?User $user = null): static
    {
        return $this->state(fn (array $attributes): array => [
            'user_id' => $user !== null ? $user->id : User::factory(),
        ]);
    }
}
