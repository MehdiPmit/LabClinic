<?php

namespace Database\Factories;

use App\Enums\PaymentMethod;
use App\Models\Bill;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Payment>
 */
class PaymentFactory extends Factory
{
    public function definition(): array
    {
        return [
            'bill_id' => Bill::factory(),
            'receipt_no' => 'RCP-'.fake()->unique()->numerify('######'),
            'amount' => '500.00',
            'method' => PaymentMethod::CASH,
            'reference' => null,
            'paid_at' => now(),
            'received_by' => User::factory(),
        ];
    }
}
