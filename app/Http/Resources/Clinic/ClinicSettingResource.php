<?php

namespace App\Http\Resources\Clinic;

use App\Models\ClinicSetting;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin ClinicSetting
 */
class ClinicSettingResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'clinic_name' => $this->clinic_name,
            'address' => $this->address,
            'phone' => $this->phone,
            'ambulance_phone' => $this->ambulance_phone,
            'latitude' => $this->latitude !== null ? (string) $this->latitude : null,
            'longitude' => $this->longitude !== null ? (string) $this->longitude : null,
            'prescription_header' => $this->prescription_header,
            'receipt_header' => $this->receipt_header,
            'visit_reminder_minutes' => $this->visit_reminder_minutes,
            'followup_reminder_minutes' => $this->followup_reminder_minutes,
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
