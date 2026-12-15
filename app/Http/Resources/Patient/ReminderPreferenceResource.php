<?php

namespace App\Http\Resources\Patient;

use App\Models\ReminderPreference;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin ReminderPreference
 */
class ReminderPreferenceResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'patient_id' => $this->patient_id,
            'medicine_sms' => $this->medicine_sms,
            'visit_sms' => $this->visit_sms,
            'followup_sms' => $this->followup_sms,
            'patient' => $this->whenLoaded(
                'patient',
                fn () => PatientResource::make($this->patient)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
