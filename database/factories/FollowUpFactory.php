<?php

namespace Database\Factories;

use App\Enums\FollowUpStatus;
use App\Models\Consultation;
use App\Models\FollowUp;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<FollowUp>
 */
class FollowUpFactory extends Factory
{
    public function definition(): array
    {
        return [
            'consultation_id' => Consultation::factory(),
            'visit_date' => now()->addDays(7)->toDateString(),
            'status' => FollowUpStatus::PENDING,
            'notes' => fake()->sentence(),
        ];
    }
}
