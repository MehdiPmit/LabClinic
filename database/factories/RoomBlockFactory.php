<?php

namespace Database\Factories;

use App\Models\Room;
use App\Models\RoomBlock;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RoomBlock>
 */
class RoomBlockFactory extends Factory
{
    public function definition(): array
    {
        $starts = now()->addDays(5)->startOfDay();

        return [
            'room_id' => Room::factory(),
            'bed_id' => null,
            'starts_at' => $starts,
            'ends_at' => $starts->copy()->addDays(1),
            'reason' => 'Scheduled maintenance',
        ];
    }
}
