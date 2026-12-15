<?php

namespace App\Http\Resources\Room;

use App\Models\Bed;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Bed
 */
class BedResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'room_id' => $this->room_id,
            'bed_no' => $this->bed_no,
            'daily_charge' => (float) $this->daily_charge,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'room' => $this->whenLoaded(
                'room',
                fn () => RoomResource::make($this->room)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
