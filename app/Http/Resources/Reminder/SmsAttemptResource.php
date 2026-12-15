<?php

namespace App\Http\Resources\Reminder;

use App\Models\SmsAttempt;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin SmsAttempt
 */
class SmsAttemptResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'reminder_id' => $this->reminder_id,
            'recipient' => $this->recipient,
            'provider_reference' => $this->provider_reference,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'attempted_at' => $this->attempted_at->toIso8601String(),
            'error_message' => $this->error_message,
            'reminder' => $this->whenLoaded(
                'reminder',
                fn () => ReminderResource::make($this->reminder)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
