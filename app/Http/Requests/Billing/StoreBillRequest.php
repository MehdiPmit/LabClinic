<?php

namespace App\Http\Requests\Billing;

use App\Enums\BillStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBillRequest extends FormRequest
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
            'bill_no' => 'nullable|string|max:255|unique:bills,bill_no',
            'status' => ['required', Rule::enum(BillStatus::class)],
            'issued_at' => 'required|date',
            'discount' => 'required|numeric|min:0|max:9999999999.99',
            'cancel_reason' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.service_id' => 'nullable|integer|exists:services,id',
            'items.*.appointment_id' => 'nullable|integer|exists:appointments,id',
            'items.*.room_booking_id' => 'nullable|integer|exists:room_bookings,id',
            'items.*.description' => 'required|string|max:255',
            'items.*.quantity' => 'required|numeric|min:0.001|max:999999999.999',
            'items.*.unit_price' => 'required|numeric|min:0|max:9999999999.99',
        ];
    }
}
