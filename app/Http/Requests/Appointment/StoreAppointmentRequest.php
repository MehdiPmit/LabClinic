<?php

namespace App\Http\Requests\Appointment;

use App\Enums\AppointmentStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAppointmentRequest extends FormRequest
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
            'doctor_id' => 'required|integer|exists:doctors,id',
            'slot_id' => 'nullable|integer|exists:doctor_slots,id',
            'status' => ['nullable', Rule::enum(AppointmentStatus::class)],
            'requested_at' => 'required|date',
            'booked_fee' => 'nullable|numeric|min:0|max:9999999999.99',
            'reason' => 'nullable|string',
        ];
    }
}
