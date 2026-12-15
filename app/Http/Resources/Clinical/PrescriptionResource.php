<?php

namespace App\Http\Resources\Clinical;

use App\Models\Prescription;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Prescription
 */
class PrescriptionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'consultation_id' => $this->consultation_id,
            'prescription_no' => $this->prescription_no,
            'issued_at' => $this->issued_at->toIso8601String(),
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'shared_at' => $this->shared_at?->toIso8601String(),
            'consultation' => $this->whenLoaded(
                'consultation',
                fn () => ConsultationResource::make($this->consultation)->resolve($request),
            ),
            'items' => $this->whenLoaded(
                'items',
                fn () => PrescriptionItemResource::collection($this->items)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
