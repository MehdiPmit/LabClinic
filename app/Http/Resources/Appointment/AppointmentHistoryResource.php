<?php

namespace App\Http\Resources\Appointment;

use App\Http\Resources\Doctor\DoctorSlotResource;
use App\Http\Resources\User\UserResource;
use App\Models\AppointmentHistory;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin AppointmentHistory
 */
class AppointmentHistoryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'appointment_id' => $this->appointment_id,
            'old_slot_id' => $this->old_slot_id,
            'new_slot_id' => $this->new_slot_id,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'reason' => $this->reason,
            'changed_by' => $this->changed_by,
            'old_slot' => $this->whenLoaded(
                'oldSlot',
                fn () => DoctorSlotResource::make($this->oldSlot)->resolve($request),
            ),
            'new_slot' => $this->whenLoaded(
                'newSlot',
                fn () => DoctorSlotResource::make($this->newSlot)->resolve($request),
            ),
            'changer' => $this->whenLoaded(
                'changer',
                fn () => UserResource::make($this->changer)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
