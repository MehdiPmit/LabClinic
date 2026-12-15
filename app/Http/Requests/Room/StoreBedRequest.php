<?php

namespace App\Http\Requests\Room;

use App\Enums\BedStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBedRequest extends FormRequest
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
        $roomId = $this->input('room_id');

        return [
            'room_id' => 'required|integer|exists:rooms,id',
            'bed_no' => [
                'required',
                'string',
                'max:255',
                Rule::unique('beds', 'bed_no')->where(fn ($query) => $query->where('room_id', $roomId)),
            ],
            'daily_charge' => 'required|numeric|min:0|max:9999999999.99',
            'status' => ['required', Rule::enum(BedStatus::class)],
        ];
    }
}
