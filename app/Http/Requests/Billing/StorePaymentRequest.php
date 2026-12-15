<?php

namespace App\Http\Requests\Billing;

use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePaymentRequest extends FormRequest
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
            'bill_id' => 'required|integer|exists:bills,id',
            'receipt_no' => 'nullable|string|max:255|unique:payments,receipt_no',
            'amount' => 'required|numeric|min:0.01|max:9999999999.99',
            'method' => ['required', Rule::enum(PaymentMethod::class)],
            'reference' => 'nullable|string|max:255',
            'paid_at' => 'required|date',
        ];
    }
}
