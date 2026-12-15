<?php

namespace App\Http\Resources\Clinical;

use App\Models\MedicationTime;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin MedicationTime
 */
class MedicationTimeResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'medication_schedule_id' => $this->medication_schedule_id,
            'taking_time' => substr((string) $this->taking_time, 0, 5),
        ];
    }
}
