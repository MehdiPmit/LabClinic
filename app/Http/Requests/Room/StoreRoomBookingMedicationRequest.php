<?php

namespace App\Http\Requests\Room;

use Illuminate\Foundation\Http\FormRequest;

class StoreRoomBookingMedicationRequest extends FormRequest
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
            'medicine_id' => 'nullable|integer|exists:medicines,id',
            'medicine_name' => 'required|string|max:255',
            'dose' => 'nullable|string|max:255',
            'frequency' => 'nullable|string|max:255',
            'quantity' => 'required|numeric|min:0.01|max:999999',
            'unit_price' => 'required|numeric|min:0|max:9999999999.99',
            'instructions' => 'nullable|string|max:2000',
        ];
    }
}
