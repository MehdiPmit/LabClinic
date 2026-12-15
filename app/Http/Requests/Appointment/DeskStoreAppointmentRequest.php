<?php

namespace App\Http\Requests\Appointment;

use App\Enums\AppointmentStatus;
use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DeskStoreAppointmentRequest extends FormRequest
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
            'patient_id' => 'nullable|integer|exists:patients,id',
            'patient_name' => 'required_without:patient_id|nullable|string|max:255',
            'patient_phone' => 'required_without:patient_id|nullable|string|max:255',
            'patient_age' => 'nullable|integer|min:0|max:150',
            'doctor_id' => 'required|integer|exists:doctors,id',
            'slot_id' => 'nullable|integer|exists:doctor_slots,id',
            'status' => ['nullable', Rule::enum(AppointmentStatus::class)],
            'requested_at' => 'nullable|date',
            'booked_fee' => 'nullable|numeric|min:0|max:9999999999.99',
            'discount_type' => 'nullable|string|in:none,fixed,percent',
            'discount_value' => 'nullable|numeric|min:0|max:9999999999.99',
            'collect_payment' => 'nullable|boolean',
            'payments' => 'nullable|array',
            'payments.*.method' => ['required_with:payments', Rule::enum(PaymentMethod::class)],
            'payments.*.amount' => 'required_with:payments|numeric|min:0|max:9999999999.99',
            'payments.*.reference' => 'nullable|string|max:255',
            'reason' => 'nullable|string|max:1000',
        ];
    }
}
