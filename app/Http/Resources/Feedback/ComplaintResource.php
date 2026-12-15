<?php

namespace App\Http\Resources\Feedback;

use App\Http\Resources\Appointment\AppointmentResource;
use App\Http\Resources\User\UserResource;
use App\Models\Complaint;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Complaint
 */
class ComplaintResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'appointment_id' => $this->appointment_id,
            'message' => $this->message,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'response' => $this->response,
            'handled_by' => $this->handled_by,
            'resolved_at' => $this->resolved_at?->toIso8601String(),
            'appointment' => $this->whenLoaded(
                'appointment',
                fn () => AppointmentResource::make($this->appointment)->resolve($request),
            ),
            'handler' => $this->whenLoaded(
                'handler',
                fn () => UserResource::make($this->handler)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
