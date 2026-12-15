<?php

namespace App\Http\Resources\Clinical;

use App\Http\Resources\Patient\PatientResource;
use App\Http\Resources\User\UserResource;
use App\Models\PatientReport;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin PatientReport
 */
class PatientReportResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'patient_id' => $this->patient_id,
            'consultation_id' => $this->consultation_id,
            'title' => $this->title,
            'storage_key' => $this->storage_key,
            'mime_type' => $this->mime_type,
            'report_date' => $this->report_date->toDateString(),
            'shared_at' => $this->shared_at?->toIso8601String(),
            'uploaded_by' => $this->uploaded_by,
            'patient' => $this->whenLoaded(
                'patient',
                fn () => PatientResource::make($this->patient)->resolve($request),
            ),
            'consultation' => $this->whenLoaded(
                'consultation',
                fn () => ConsultationResource::make($this->consultation)->resolve($request),
            ),
            'uploader' => $this->whenLoaded(
                'uploader',
                fn () => UserResource::make($this->uploader)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
