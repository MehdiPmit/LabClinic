<?php

namespace App\Http\Requests\Room;

use App\Enums\RoomStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreRoomRequest extends FormRequest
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
            'room_type_id' => 'required|integer|exists:room_types,id',
            'room_no' => 'required|string|max:255|unique:rooms,room_no',
            'daily_charge' => 'required|numeric|min:0|max:9999999999.99',
            'status' => ['required', Rule::enum(RoomStatus::class)],
        ];
    }
}
