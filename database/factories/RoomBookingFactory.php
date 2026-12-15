<?php

namespace Database\Factories;

use App\Enums\RoomBookingStatus;
use App\Models\Patient;
use App\Models\Room;
use App\Models\RoomBooking;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RoomBooking>
 */
class RoomBookingFactory extends Factory
{
    public function definition(): array
    {
        $starts = now()->addDay()->startOfDay();

        return [
            'patient_id' => Patient::factory(),
            'room_id' => Room::factory(),
            'bed_id' => null,
            'starts_at' => $starts,
            'ends_at' => $starts->copy()->addDays(2),
            'daily_charge' => '1500.00',
            'status' => RoomBookingStatus::RESERVED,
            'checked_in_at' => null,
            'checked_out_at' => null,
            'created_by' => User::factory(),
        ];
    }
}
