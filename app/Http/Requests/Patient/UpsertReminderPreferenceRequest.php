<?php

namespace App\Http\Requests\Patient;

use Illuminate\Foundation\Http\FormRequest;

class UpsertReminderPreferenceRequest extends FormRequest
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
            'patient_id' => 'required|integer|exists:patients,id',
            'medicine_sms' => 'required|boolean',
            'visit_sms' => 'required|boolean',
            'followup_sms' => 'required|boolean',
        ];
    }
}
