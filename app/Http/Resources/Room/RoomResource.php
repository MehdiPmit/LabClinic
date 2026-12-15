<?php

namespace App\Http\Resources\Room;

use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Room
 */
class RoomResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'room_type_id' => $this->room_type_id,
            'room_no' => $this->room_no,
            'daily_charge' => (float) $this->daily_charge,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'beds_count' => $this->whenCounted('beds'),
            'room_type' => $this->whenLoaded(
                'roomType',
                fn () => RoomTypeResource::make($this->roomType)->resolve($request),
            ),
            'beds' => $this->whenLoaded(
                'beds',
                fn () => BedResource::collection($this->beds)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
