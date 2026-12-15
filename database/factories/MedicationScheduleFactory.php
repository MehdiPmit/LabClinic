<?php

namespace Database\Factories;

use App\Enums\MedicationScheduleStatus;
use App\Models\MedicationSchedule;
use App\Models\PrescriptionItem;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MedicationSchedule>
 */
class MedicationScheduleFactory extends Factory
{
    protected $model = MedicationSchedule::class;

    public function definition(): array
    {
        $start = now()->startOfDay();

        return [
            'prescription_item_id' => PrescriptionItem::factory(),
            'start_date' => $start->toDateString(),
            'end_date' => $start->copy()->addDays(7)->toDateString(),
            'status' => MedicationScheduleStatus::ACTIVE,
            'created_by' => User::factory(),
        ];
    }
}
