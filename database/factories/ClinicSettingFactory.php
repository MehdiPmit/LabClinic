<?php

namespace Database\Factories;

use App\Models\ClinicSetting;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ClinicSetting>
 */
class ClinicSettingFactory extends Factory
{
    protected $model = ClinicSetting::class;

    public function definition(): array
    {
        return [
            'clinic_name' => 'LabClinic Medical Center',
            'address' => '42 Health Avenue, Dhanmondi, Dhaka 1209',
            'phone' => '+880 1711-000100',
            'ambulance_phone' => '+880 1711-000999',
            'latitude' => '23.7464660',
            'longitude' => '90.3760150',
            'prescription_header' => 'Outpatient Department · Digital Prescription & Clinical Summary',
            'receipt_header' => 'Official Clinic Billing Receipt · Thank you for visiting LabClinic',
            'visit_reminder_minutes' => 120,
            'followup_reminder_minutes' => 1440,
        ];
    }
}
