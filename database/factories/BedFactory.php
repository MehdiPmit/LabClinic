<?php

namespace Database\Factories;

use App\Enums\BedStatus;
use App\Models\Bed;
use App\Models\Room;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Bed>
 */
class BedFactory extends Factory
{
    public function definition(): array
    {
        return [
            'room_id' => Room::factory(),
            'bed_no' => 'BED-'.fake()->unique()->numerify('###'),
            'daily_charge' => '800.00',
            'status' => BedStatus::AVAILABLE,
        ];
    }
}
