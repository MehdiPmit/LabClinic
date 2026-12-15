<?php

namespace Database\Factories;

use App\Enums\RoomStatus;
use App\Models\Room;
use App\Models\RoomType;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Room>
 */
class RoomFactory extends Factory
{
    public function definition(): array
    {
        return [
            'room_type_id' => RoomType::factory(),
            'room_no' => 'RM-'.fake()->unique()->numerify('###'),
            'daily_charge' => '1500.00',
            'status' => RoomStatus::AVAILABLE,
        ];
    }
}
