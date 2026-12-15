<?php

namespace App\Http\Resources\Room;

use App\Models\RoomBookingServiceItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin RoomBookingServiceItem
 */
class RoomBookingServiceItemResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'room_booking_id' => $this->room_booking_id,
            'service_id' => $this->service_id,
            'service_name' => $this->service_name,
            'quantity' => (float) $this->quantity,
            'unit_price' => (float) $this->unit_price,
            'line_total' => round((float) $this->quantity * (float) $this->unit_price, 2),
            'notes' => $this->notes,
            'created_by' => $this->created_by,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
