<?php

namespace Database\Factories;

use App\Models\Patient;
use App\Models\PatientReport;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PatientReport>
 */
class PatientReportFactory extends Factory
{
    public function definition(): array
    {
        return [
            'patient_id' => Patient::factory(),
            'consultation_id' => null,
            'title' => fake()->sentence(3),
            'storage_key' => 'reports/'.fake()->uuid().'.pdf',
            'mime_type' => 'application/pdf',
            'report_date' => now()->toDateString(),
            'shared_at' => null,
            'uploaded_by' => User::factory(),
        ];
    }
}
