<?php

namespace App\Http\Requests\Room;

use Illuminate\Foundation\Http\FormRequest;

class StoreRoomBookingServiceItemRequest extends FormRequest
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
            'service_id' => 'nullable|integer|exists:services,id',
            'service_name' => 'required|string|max:255',
            'quantity' => 'required|numeric|min:0.01|max:999999',
            'unit_price' => 'required|numeric|min:0|max:9999999999.99',
            'notes' => 'nullable|string|max:2000',
        ];
    }
}
