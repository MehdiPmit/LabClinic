<?php

namespace App\Http\Resources\Doctor;

use App\Models\DoctorSchedule;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin DoctorSchedule
 */
class DoctorScheduleResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'doctor_id' => $this->doctor_id,
            'weekday' => $this->weekday,
            'start_time' => substr($this->start_time, 0, 5),
            'end_time' => substr($this->end_time, 0, 5),
            'slot_minutes' => $this->slot_minutes,
            'doctor' => $this->whenLoaded('doctor', fn () => DoctorResource::make($this->doctor)->resolve($request)),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
