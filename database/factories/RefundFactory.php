<?php

namespace Database\Factories;

use App\Models\Payment;
use App\Models\Refund;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Refund>
 */
class RefundFactory extends Factory
{
    public function definition(): array
    {
        return [
            'payment_id' => Payment::factory(),
            'amount' => '100.00',
            'reason' => fake()->sentence(),
            'reference' => null,
            'refunded_at' => now(),
            'processed_by' => User::factory(),
        ];
    }
}
