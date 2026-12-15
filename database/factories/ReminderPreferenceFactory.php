<?php

namespace Database\Factories;

use App\Models\Patient;
use App\Models\ReminderPreference;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ReminderPreference>
 */
class ReminderPreferenceFactory extends Factory
{
    public function definition(): array
    {
        return [
            'patient_id' => Patient::factory(),
            'medicine_sms' => true,
            'visit_sms' => true,
            'followup_sms' => true,
        ];
    }
}
