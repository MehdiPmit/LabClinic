<?php

namespace App\Http\Requests\Room;

use App\Enums\RoomBookingStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRoomBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'patient_id' => 'required|integer|exists:patients,id',
            'room_id' => 'required|integer|exists:rooms,id',
            'bed_id' => 'nullable|integer|exists:beds,id',
            'doctor_id' => 'nullable|integer|exists:doctors,id',
            'starts_at' => 'required|date',
            'ends_at' => 'required|date|after:starts_at',
            'daily_charge' => 'nullable|numeric|min:0|max:9999999999.99',
            'status' => ['required', Rule::enum(RoomBookingStatus::class)],
        ];
    }
}
