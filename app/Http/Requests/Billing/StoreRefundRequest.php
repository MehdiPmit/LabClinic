<?php

namespace App\Http\Requests\Billing;

use Illuminate\Foundation\Http\FormRequest;

class StoreRefundRequest extends FormRequest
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
            'payment_id' => 'required|integer|exists:payments,id',
            'amount' => 'required|numeric|min:0.01|max:9999999999.99',
            'reason' => 'required|string',
            'reference' => 'nullable|string|max:255',
            'refunded_at' => 'required|date',
        ];
    }
}
