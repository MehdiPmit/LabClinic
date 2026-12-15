<?php

namespace App\Http\Resources\Room;

use App\Enums\BillStatus;
use App\Http\Resources\Clinical\PatientReportResource;
use App\Http\Resources\Doctor\DoctorResource;
use App\Http\Resources\Patient\PatientResource;
use App\Http\Resources\User\UserResource;
use App\Models\BillItem;
use App\Models\RoomBooking;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin RoomBooking
 */
class RoomBookingResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'patient_id' => $this->patient_id,
            'room_id' => $this->room_id,
            'bed_id' => $this->bed_id,
            'doctor_id' => $this->doctor_id,
            'starts_at' => $this->starts_at->toIso8601String(),
            'ends_at' => $this->ends_at->toIso8601String(),
            'daily_charge' => (float) $this->daily_charge,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'checked_in_at' => $this->checked_in_at?->toIso8601String(),
            'checked_out_at' => $this->checked_out_at?->toIso8601String(),
            'created_by' => $this->created_by,
            'patient' => $this->whenLoaded(
                'patient',
                fn () => PatientResource::make($this->patient)->resolve($request),
            ),
            'room' => $this->whenLoaded(
                'room',
                fn () => RoomResource::make($this->room)->resolve($request),
            ),
            'bed' => $this->whenLoaded(
                'bed',
                fn () => BedResource::make($this->bed)->resolve($request),
            ),
            'doctor' => $this->whenLoaded(
                'doctor',
                fn () => DoctorResource::make($this->doctor)->resolve($request),
            ),
            'medications' => $this->whenLoaded(
                'medications',
                fn () => RoomBookingMedicationResource::collection($this->medications)->resolve($request),
            ),
            'services' => $this->whenLoaded(
                'services',
                fn () => RoomBookingServiceItemResource::collection($this->services)->resolve($request),
            ),
            'reports' => $this->whenLoaded(
                'reports',
                fn () => PatientReportResource::collection($this->reports)->resolve($request),
            ),
            'bill_id' => $this->whenLoaded(
                'billItems',
                fn () => $this->billItems
                    ->first(function (BillItem $item): bool {
                        if (! $item->relationLoaded('bill')) {
                            return true;
                        }

                        return $item->bill->status !== BillStatus::CANCELLED;
                    })
                    ?->bill_id,
            ),
            'creator' => $this->whenLoaded(
                'creator',
                fn () => UserResource::make($this->creator)->resolve($request),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
