<?php

namespace App\Http\Resources\Patient;

use App\Http\Resources\User\UserResource;
use App\Models\PatientMatchReview;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin PatientMatchReview
 */
class PatientMatchReviewResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'patient_id' => $this->patient_id,
            'candidate_id' => $this->candidate_id,
            'decision' => $this->decision->value,
            'decision_label' => $this->decision->label(),
            'reviewed_by' => $this->reviewed_by,
            'patient' => $this->whenLoaded(
                'patient',
                fn () => PatientResource::make($this->patient)->resolve($request),
            ),
            'candidate' => $this->whenLoaded(
                'candidate',
                fn () => PatientResource::make($this->candidate)->resolve($request),
            ),
            'reviewer' => $this->whenLoaded(
                'reviewer',
                fn () => UserResource::make($this->reviewer)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
