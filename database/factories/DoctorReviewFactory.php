<?php

namespace Database\Factories;

use App\Enums\DoctorReviewStatus;
use App\Models\Appointment;
use App\Models\DoctorReview;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<DoctorReview>
 */
class DoctorReviewFactory extends Factory
{
    protected $model = DoctorReview::class;

    public function definition(): array
    {
        return [
            'appointment_id' => Appointment::factory(),
            'rating' => fake()->numberBetween(3, 5),
            'comment' => fake()->sentence(),
            'status' => DoctorReviewStatus::PUBLISHED,
        ];
    }
}
