<?php

namespace App\Http\Requests\Clinical;

use Illuminate\Foundation\Http\FormRequest;

class StoreConsultationRequest extends FormRequest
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
            'appointment_id' => 'required|integer|exists:appointments,id|unique:consultations,appointment_id',
            'symptoms' => 'nullable|string',
            'observations' => 'nullable|string',
            'diagnosis' => 'nullable|string',
            'treatment_notes' => 'nullable|string',
            'complete' => 'nullable|boolean',
            'follow_up_date' => 'nullable|date',
            'follow_up_notes' => 'nullable|string|max:1000',
        ];
    }
}
