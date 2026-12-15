<?php

namespace App\Http\Resources\Room;

use App\Models\RoomBlock;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin RoomBlock
 */
class RoomBlockResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'room_id' => $this->room_id,
            'bed_id' => $this->bed_id,
            'starts_at' => $this->starts_at->toIso8601String(),
            'ends_at' => $this->ends_at->toIso8601String(),
            'reason' => $this->reason,
            'room' => $this->whenLoaded(
                'room',
                fn () => RoomResource::make($this->room)->resolve($request),
            ),
            'bed' => $this->whenLoaded(
                'bed',
                fn () => BedResource::make($this->bed)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
