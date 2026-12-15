<?php

namespace App\Http\Resources\Clinical;

use App\Http\Resources\User\UserResource;
use App\Models\MedicationSchedule;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin MedicationSchedule
 */
class MedicationScheduleResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'prescription_item_id' => $this->prescription_item_id,
            'start_date' => $this->start_date->toDateString(),
            'end_date' => $this->end_date->toDateString(),
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'created_by' => $this->created_by,
            'prescription_item' => $this->whenLoaded(
                'prescriptionItem',
                fn () => PrescriptionItemResource::make($this->prescriptionItem)->resolve($request),
            ),
            'creator' => $this->whenLoaded(
                'creator',
                fn () => UserResource::make($this->creator)->resolve($request),
            ),
            'times' => $this->whenLoaded(
                'times',
                fn () => MedicationTimeResource::collection($this->times)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
