<?php

namespace App\Http\Resources\Appointment;

use App\Http\Resources\Clinical\ConsultationResource;
use App\Http\Resources\Doctor\DoctorResource;
use App\Http\Resources\Doctor\DoctorSlotResource;
use App\Http\Resources\Patient\PatientResource;
use App\Http\Resources\User\UserResource;
use App\Models\Appointment;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Appointment
 */
class AppointmentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'patient_id' => $this->patient_id,
            'doctor_id' => $this->doctor_id,
            'slot_id' => $this->slot_id,
            'active_slot_id' => $this->active_slot_id,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'requested_at' => $this->requested_at->toIso8601String(),
            'booked_fee' => $this->booked_fee !== null ? (float) $this->booked_fee : null,
            'checked_in_at' => $this->checked_in_at?->toIso8601String(),
            'queue_no' => $this->queue_no,
            'created_by' => $this->created_by,
            'patient' => $this->whenLoaded(
                'patient',
                fn () => PatientResource::make($this->patient)->resolve($request),
            ),
            'doctor' => $this->whenLoaded(
                'doctor',
                fn () => DoctorResource::make($this->doctor)->resolve($request),
            ),
            'slot' => $this->whenLoaded(
                'slot',
                fn () => DoctorSlotResource::make($this->slot)->resolve($request),
            ),
            'active_slot' => $this->whenLoaded(
                'activeSlot',
                fn () => DoctorSlotResource::make($this->activeSlot)->resolve($request),
            ),
            'creator' => $this->whenLoaded(
                'creator',
                fn () => UserResource::make($this->creator)->resolve($request),
            ),
            'history' => $this->whenLoaded(
                'history',
                fn () => AppointmentHistoryResource::collection($this->history)->resolve($request),
            ),
            'consultation' => $this->whenLoaded(
                'consultation',
                fn () => ConsultationResource::make($this->consultation)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
