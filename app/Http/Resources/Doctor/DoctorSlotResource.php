<?php

namespace App\Http\Resources\Doctor;

use App\Models\DoctorSlot;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin DoctorSlot
 */
class DoctorSlotResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'doctor_id' => $this->doctor_id,
            'starts_at' => $this->starts_at->toIso8601String(),
            'ends_at' => $this->ends_at->toIso8601String(),
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'doctor' => $this->whenLoaded('doctor', fn () => DoctorResource::make($this->doctor)->resolve($request)),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
