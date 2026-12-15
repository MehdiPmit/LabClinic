<?php

namespace App\Http\Resources\Reminder;

use App\Http\Resources\Appointment\AppointmentResource;
use App\Http\Resources\Clinical\FollowUpResource;
use App\Http\Resources\Patient\PatientResource;
use App\Models\Reminder;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Reminder
 */
class ReminderResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'patient_id' => $this->patient_id,
            'appointment_id' => $this->appointment_id,
            'follow_up_id' => $this->follow_up_id,
            'medication_time_id' => $this->medication_time_id,
            'kind' => $this->kind->value,
            'kind_label' => $this->kind->label(),
            'send_at' => $this->send_at->toIso8601String(),
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'dedupe_key' => $this->dedupe_key,
            'patient' => $this->whenLoaded(
                'patient',
                fn () => PatientResource::make($this->patient)->resolve($request),
            ),
            'appointment' => $this->whenLoaded(
                'appointment',
                fn () => AppointmentResource::make($this->appointment)->resolve($request),
            ),
            'follow_up' => $this->whenLoaded(
                'followUp',
                fn () => FollowUpResource::make($this->followUp)->resolve($request),
            ),
            'sms_attempts' => $this->whenLoaded(
                'smsAttempts',
                fn () => SmsAttemptResource::collection($this->smsAttempts)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
