<?php

namespace Database\Factories;

use App\Enums\ComplaintStatus;
use App\Models\Appointment;
use App\Models\Complaint;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Complaint>
 */
class ComplaintFactory extends Factory
{
    protected $model = Complaint::class;

    public function definition(): array
    {
        return [
            'appointment_id' => Appointment::factory(),
            'message' => fake()->paragraph(),
            'status' => ComplaintStatus::OPEN,
            'response' => null,
            'handled_by' => null,
            'resolved_at' => null,
        ];
    }
}
