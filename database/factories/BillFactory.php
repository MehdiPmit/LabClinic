<?php

namespace Database\Factories;

use App\Enums\BillStatus;
use App\Models\Bill;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Bill>
 */
class BillFactory extends Factory
{
    public function definition(): array
    {
        return [
            'patient_id' => Patient::factory(),
            'bill_no' => 'INV-'.fake()->unique()->numerify('######'),
            'status' => BillStatus::ISSUED,
            'issued_at' => now(),
            'discount' => '0.00',
            'created_by' => User::factory(),
            'cancel_reason' => null,
        ];
    }
}
