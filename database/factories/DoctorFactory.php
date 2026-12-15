<?php

namespace Database\Factories;

use App\Enums\DoctorStatus;
use App\Models\Department;
use App\Models\Doctor;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Doctor>
 */
class DoctorFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'department_id' => Department::factory(),
            'registration_no' => 'REG-'.fake()->unique()->numerify('#####'),
            'visit_fee' => '500.00',
            'status' => DoctorStatus::ACTIVE,
        ];
    }
}
