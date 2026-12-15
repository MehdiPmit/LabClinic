<?php

namespace App\Http\Requests\Room;

use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DischargeRoomBookingRequest extends FormRequest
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
            'checked_out_at' => 'nullable|date',
            'doctor_fee' => 'nullable|numeric|min:0|max:9999999999.99',
            'discount' => 'nullable|numeric|min:0|max:9999999999.99',
            'collect_payment' => 'sometimes|boolean',
            'payment_amount' => 'nullable|numeric|min:0|max:9999999999.99',
            'payment_method' => ['nullable', Rule::enum(PaymentMethod::class)],
            'payment_reference' => 'nullable|string|max:255',
        ];
    }
}
