<?php

namespace App\Http\Resources\Room;

use App\Models\RoomBookingMedication;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin RoomBookingMedication
 */
class RoomBookingMedicationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'room_booking_id' => $this->room_booking_id,
            'medicine_id' => $this->medicine_id,
            'medicine_name' => $this->medicine_name,
            'dose' => $this->dose,
            'frequency' => $this->frequency,
            'quantity' => (float) $this->quantity,
            'unit_price' => (float) $this->unit_price,
            'line_total' => round((float) $this->quantity * (float) $this->unit_price, 2),
            'instructions' => $this->instructions,
            'created_by' => $this->created_by,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
