<?php

namespace Database\Factories;

use App\Models\Bill;
use App\Models\BillItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<BillItem>
 */
class BillItemFactory extends Factory
{
    public function definition(): array
    {
        return [
            'bill_id' => Bill::factory(),
            'service_id' => null,
            'appointment_id' => null,
            'room_booking_id' => null,
            'description' => fake()->sentence(3),
            'quantity' => '1.000',
            'unit_price' => '500.00',
        ];
    }
}
