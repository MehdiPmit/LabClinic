<?php

namespace App\Http\Requests\Room;

use App\Enums\BedStatus;
use App\Models\Bed;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateBedRequest extends FormRequest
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
        /** @var Bed|int|string|null $bed */
        $bed = $this->route('bed');
        $bedId = $bed instanceof Bed ? $bed->id : $bed;
        $roomId = $this->input('room_id');

        return [
            'room_id' => 'required|integer|exists:rooms,id',
            'bed_no' => [
                'required',
                'string',
                'max:255',
                Rule::unique('beds', 'bed_no')
                    ->where(fn ($query) => $query->where('room_id', $roomId))
                    ->ignore($bedId),
            ],
            'daily_charge' => 'required|numeric|min:0|max:9999999999.99',
            'status' => ['required', Rule::enum(BedStatus::class)],
        ];
    }
}
