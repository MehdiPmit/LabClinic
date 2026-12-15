<?php

namespace Database\Factories;

use App\Enums\SmsAttemptStatus;
use App\Models\Reminder;
use App\Models\SmsAttempt;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SmsAttempt>
 */
class SmsAttemptFactory extends Factory
{
    protected $model = SmsAttempt::class;

    public function definition(): array
    {
        return [
            'reminder_id' => Reminder::factory(),
            'recipient' => '+8801'.fake()->numerify('#########'),
            'provider_reference' => 'SMS-'.strtoupper(fake()->bothify('??######')),
            'status' => SmsAttemptStatus::SENT,
            'attempted_at' => now()->subMinutes(fake()->numberBetween(5, 120)),
            'error_message' => null,
        ];
    }
}
