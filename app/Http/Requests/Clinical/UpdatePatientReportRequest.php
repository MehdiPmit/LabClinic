<?php

namespace App\Http\Requests\Clinical;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePatientReportRequest extends FormRequest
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
            'consultation_id' => 'nullable|integer|exists:consultations,id',
            'title' => 'required|string|max:255',
            'file' => 'nullable|file|max:20480',
            'storage_key' => 'nullable|string|max:255',
            'mime_type' => 'nullable|string|max:255',
            'report_date' => 'required|date',
            'shared_at' => 'nullable|date',
        ];
    }
}
