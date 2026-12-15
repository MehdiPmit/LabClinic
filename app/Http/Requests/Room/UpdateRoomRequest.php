<?php

namespace App\Http\Requests\Room;

use App\Enums\RoomStatus;
use App\Models\Room;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRoomRequest extends FormRequest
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
        /** @var Room|int|string|null $room */
        $room = $this->route('room');
        $roomId = $room instanceof Room ? $room->id : $room;

        return [
            'room_type_id' => 'required|integer|exists:room_types,id',
            'room_no' => [
                'required',
                'string',
                'max:255',
                Rule::unique('rooms', 'room_no')->ignore($roomId),
            ],
            'daily_charge' => 'required|numeric|min:0|max:9999999999.99',
            'status' => ['required', Rule::enum(RoomStatus::class)],
        ];
    }
}
