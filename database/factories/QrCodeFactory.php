<?php

namespace Database\Factories;

use App\Models\Patient;
use App\Models\QrCode;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<QrCode>
 */
class QrCodeFactory extends Factory
{
    protected $model = QrCode::class;

    public function definition(): array
    {
        return [
            'patient_id' => Patient::factory(),
            'prescription_id' => null,
            'token_hash' => hash('sha256', Str::random(40)),
            'expires_at' => now()->addDays(90),
            'revoked_at' => null,
        ];
    }
}
