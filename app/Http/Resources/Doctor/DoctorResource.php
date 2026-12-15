<?php

namespace App\Http\Resources\Doctor;

use App\Http\Resources\User\UserResource;
use App\Models\Doctor;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Doctor
 */
class DoctorResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'department_id' => $this->department_id,
            'registration_no' => $this->registration_no,
            'visit_fee' => (float) $this->visit_fee,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'user' => $this->whenLoaded('user', fn () => UserResource::make($this->user)->resolve($request)),
            'department' => $this->whenLoaded('department', fn () => DepartmentResource::make($this->department)->resolve($request)),
            'schedules' => $this->whenLoaded('schedules', fn () => DoctorScheduleResource::collection($this->schedules)->resolve($request)),
            'leaves' => $this->whenLoaded('leaves', fn () => DoctorLeaveResource::collection($this->leaves)->resolve($request)),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
