<?php

namespace Database\Factories;

use App\Models\Medicine;
use App\Models\Prescription;
use App\Models\PrescriptionItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PrescriptionItem>
 */
class PrescriptionItemFactory extends Factory
{
    public function definition(): array
    {
        return [
            'prescription_id' => Prescription::factory(),
            'medicine_id' => Medicine::factory(),
            'medicine_name' => 'Paracetamol 500mg',
            'dose' => '1 tablet',
            'frequency' => 'Twice daily',
            'duration' => '5 days',
            'instructions' => 'After meals',
            'information_url' => null,
        ];
    }
}
