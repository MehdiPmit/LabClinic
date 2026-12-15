<?php

namespace App\Http\Requests\Billing;

use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePosBillRequest extends FormRequest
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
            'discount_type' => 'nullable|string|in:none,fixed,percent',
            'discount_value' => 'nullable|numeric|min:0|max:9999999999.99',
            'collect_payment' => 'nullable|boolean',
            'items' => 'required|array|min:1',
            'items.*.service_id' => 'nullable|integer|exists:services,id',
            'items.*.appointment_id' => 'nullable|integer|exists:appointments,id',
            'items.*.room_booking_id' => 'nullable|integer|exists:room_bookings,id',
            'items.*.description' => 'required|string|max:255',
            'items.*.quantity' => 'required|numeric|gt:0|max:999999.999',
            'items.*.unit_price' => 'required|numeric|min:0|max:9999999999.99',
            'payments' => 'nullable|array',
            'payments.*.method' => ['required_with:payments', Rule::enum(PaymentMethod::class)],
            'payments.*.amount' => 'required_with:payments|numeric|min:0|max:9999999999.99',
            'payments.*.reference' => 'nullable|string|max:255',
        ];
    }
}
