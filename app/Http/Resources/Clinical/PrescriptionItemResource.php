<?php

namespace App\Http\Resources\Clinical;

use App\Models\PrescriptionItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin PrescriptionItem
 */
class PrescriptionItemResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'prescription_id' => $this->prescription_id,
            'medicine_id' => $this->medicine_id,
            'medicine_name' => $this->medicine_name,
            'dose' => $this->dose,
            'frequency' => $this->frequency,
            'duration' => $this->duration,
            'instructions' => $this->instructions,
            'information_url' => $this->information_url,
            'medicine' => $this->whenLoaded(
                'medicine',
                fn () => MedicineResource::make($this->medicine)->resolve($request),
            ),
            'prescription' => $this->whenLoaded(
                'prescription',
                fn () => PrescriptionResource::make($this->prescription)->resolve($request),
            ),
            'medication_schedules' => $this->whenLoaded(
                'medicationSchedules',
                fn () => MedicationScheduleResource::collection($this->medicationSchedules)->resolve($request),
            ),
        ];
    }
}
