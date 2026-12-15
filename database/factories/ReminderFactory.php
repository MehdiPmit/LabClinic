<?php

namespace Database\Factories;

use App\Enums\ReminderKind;
use App\Enums\ReminderStatus;
use App\Models\Patient;
use App\Models\Reminder;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Reminder>
 */
class ReminderFactory extends Factory
{
    protected $model = Reminder::class;

    public function definition(): array
    {
        return [
            'patient_id' => Patient::factory(),
            'appointment_id' => null,
            'follow_up_id' => null,
            'medication_time_id' => null,
            'kind' => fake()->randomElement(ReminderKind::cases()),
            'send_at' => now()->addHours(fake()->numberBetween(1, 48)),
            'status' => ReminderStatus::PENDING,
            'dedupe_key' => 'rem-'.Str::uuid()->toString(),
        ];
    }
}
