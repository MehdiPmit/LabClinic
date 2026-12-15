<?php

namespace App\Http\Requests\Appointment;

use Illuminate\Foundation\Http\FormRequest;

class TriageAppointmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, string|array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'symptoms' => 'nullable|string|max:5000',
            'observations' => 'nullable|string|max:5000',
            'send_to_doctor' => 'sometimes|boolean',
        ];
    }
}
