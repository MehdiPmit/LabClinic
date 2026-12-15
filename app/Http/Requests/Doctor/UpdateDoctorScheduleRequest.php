<?php

namespace App\Http\Requests\Doctor;

use Illuminate\Foundation\Http\FormRequest;

class UpdateDoctorScheduleRequest extends FormRequest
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
            'doctor_id' => 'required|integer|exists:doctors,id',
            'weekday' => 'required|integer|min:0|max:6',
            'start_time' => 'required|string',
            'end_time' => 'required|string',
            'slot_minutes' => 'required|integer|min:5|max:480',
        ];
    }
}
