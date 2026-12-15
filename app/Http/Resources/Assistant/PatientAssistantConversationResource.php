<?php

namespace App\Http\Resources\Assistant;

use App\Models\PatientAssistantConversation;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin PatientAssistantConversation
 */
class PatientAssistantConversationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user' => $this->whenLoaded('user', fn (): array => [
                'name' => $this->user->name,
                'email' => $this->user->email,
            ]),
            'messages_count' => $this->whenCounted('messages'),
            'latest_message' => $this->whenLoaded(
                'latestMessage',
                fn () => PatientAssistantMessageResource::make($this->latestMessage)->resolve($request),
            ),
            'messages' => $this->whenLoaded(
                'messages',
                fn () => PatientAssistantMessageResource::collection($this->messages)->resolve($request),
            ),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
