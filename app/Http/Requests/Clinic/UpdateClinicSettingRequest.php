<?php

namespace App\Http\Requests\Clinic;

use Illuminate\Foundation\Http\FormRequest;

class UpdateClinicSettingRequest extends FormRequest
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
            'clinic_name' => 'required|string|max:255',
            'address' => 'required|string|max:2000',
            'phone' => 'required|string|max:255',
            'ambulance_phone' => 'required|string|max:255',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'prescription_header' => 'nullable|string|max:4000',
            'receipt_header' => 'nullable|string|max:4000',
            'visit_reminder_minutes' => 'required|integer|min:0|max:10080',
            'followup_reminder_minutes' => 'required|integer|min:0|max:43200',
        ];
    }
}
