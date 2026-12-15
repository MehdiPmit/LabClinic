<?php

namespace App\Http\Resources\Doctor;

use App\Models\DoctorLeave;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin DoctorLeave
 */
class DoctorLeaveResource extends JsonResource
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
            'reason' => $this->reason,
            'doctor' => $this->whenLoaded('doctor', fn () => DoctorResource::make($this->doctor)->resolve($request)),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
