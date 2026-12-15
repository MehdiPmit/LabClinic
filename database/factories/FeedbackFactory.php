<?php

namespace Database\Factories;

use App\Models\Feedback;
use App\Models\Patient;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Feedback>
 */
class FeedbackFactory extends Factory
{
    protected $model = Feedback::class;

    public function definition(): array
    {
        return [
            'patient_id' => Patient::factory(),
            'rating' => fake()->numberBetween(3, 5),
            'comment' => fake()->sentence(),
            'reviewed_at' => null,
            'reviewed_by' => null,
        ];
    }
}
