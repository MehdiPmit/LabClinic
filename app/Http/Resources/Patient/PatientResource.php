<?php

namespace App\Http\Resources\Patient;

use App\Http\Resources\User\UserResource;
use App\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Patient
 */
class PatientResource extends JsonResource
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
            'user_id' => $this->user_id,
            'patient_no' => $this->patient_no,
            'name' => $this->name,
            'phone' => $this->phone,
            'birth_date' => $this->birth_date?->toDateString(),
            'reported_age' => $this->reported_age,
            'address' => $this->address,
            'blood_group' => $this->blood_group?->value,
            'blood_group_label' => $this->blood_group?->label(),
            'health_notes' => $this->health_notes,
            'created_by' => $this->created_by,
            'appointments_count' => $this->whenCounted('appointments'),
            'bills_count' => $this->whenCounted('bills'),
            'total_paid' => $this->when(
                array_key_exists('payments_sum_amount', $this->resource->getAttributes()),
                fn (): float => round((float) ($this->resource->getAttribute('payments_sum_amount') ?? 0), 2),
            ),
            'user' => $this->whenLoaded(
                'user',
                fn () => UserResource::make($this->user)->resolve($request),
            ),
            'creator' => $this->whenLoaded(
                'creator',
                fn () => UserResource::make($this->creator)->resolve($request),
            ),
            'match_reviews' => $this->whenLoaded(
                'matchReviews',
                fn () => PatientMatchReviewResource::collection($this->matchReviews)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
