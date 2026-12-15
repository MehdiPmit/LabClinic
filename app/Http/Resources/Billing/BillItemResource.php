<?php

namespace App\Http\Resources\Billing;

use App\Http\Resources\Appointment\AppointmentResource;
use App\Http\Resources\Room\RoomBookingResource;
use App\Models\BillItem;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin BillItem
 */
class BillItemResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $quantity = (float) $this->quantity;
        $unitPrice = (float) $this->unit_price;

        return [
            'id' => $this->id,
            'bill_id' => $this->bill_id,
            'service_id' => $this->service_id,
            'appointment_id' => $this->appointment_id,
            'room_booking_id' => $this->room_booking_id,
            'description' => $this->description,
            'quantity' => $quantity,
            'unit_price' => $unitPrice,
            'line_total' => round($quantity * $unitPrice, 2),
            'service' => $this->whenLoaded(
                'service',
                fn () => ServiceResource::make($this->service)->resolve($request),
            ),
            'appointment' => $this->whenLoaded(
                'appointment',
                fn () => AppointmentResource::make($this->appointment)->resolve($request),
            ),
            'room_booking' => $this->whenLoaded(
                'roomBooking',
                fn () => RoomBookingResource::make($this->roomBooking)->resolve($request),
            ),
            'bill' => $this->whenLoaded(
                'bill',
                fn () => BillResource::make($this->bill)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
