<?php

namespace App\Http\Requests\Clinical;

use App\Models\Consultation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateConsultationRequest extends FormRequest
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
        /** @var Consultation|int|string|null $consultation */
        $consultation = $this->route('consultation');
        $consultationId = $consultation instanceof Consultation ? $consultation->id : $consultation;

        return [
            'appointment_id' => [
                'required',
                'integer',
                'exists:appointments,id',
                Rule::unique('consultations', 'appointment_id')->ignore($consultationId),
            ],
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
