<?php

namespace App\Http\Resources\Clinical;

use App\Http\Resources\Appointment\AppointmentResource;
use App\Models\Consultation;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Consultation
 */
class ConsultationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'appointment_id' => $this->appointment_id,
            'symptoms' => $this->symptoms,
            'observations' => $this->observations,
            'diagnosis' => $this->diagnosis,
            'treatment_notes' => $this->treatment_notes,
            'completed_at' => $this->completed_at?->toIso8601String(),
            'appointment' => $this->whenLoaded(
                'appointment',
                fn () => AppointmentResource::make($this->appointment)->resolve($request),
            ),
            'prescriptions' => $this->whenLoaded(
                'prescriptions',
                fn () => PrescriptionResource::collection($this->prescriptions)->resolve($request),
            ),
            'follow_ups' => $this->whenLoaded(
                'followUps',
                fn () => FollowUpResource::collection($this->followUps)->resolve($request),
            ),
            'patient_reports' => $this->whenLoaded(
                'patientReports',
                fn () => PatientReportResource::collection($this->patientReports)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
