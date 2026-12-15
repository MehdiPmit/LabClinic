<?php

namespace App\Http\Requests\Patient;

use App\Enums\BloodGroup;
use App\Models\Patient;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePatientRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $patient = $this->route('patient');
        $patientId = $patient instanceof Patient ? $patient->id : null;

        return [
            'account_mode' => 'nullable|string|in:none,link,create',
            'user_id' => [
                'nullable',
                'integer',
                'exists:users,id',
                Rule::unique('patients', 'user_id')->ignore($patientId),
            ],
            'login_email' => 'required_if:account_mode,create|nullable|string|email|max:255|unique:users,email',
            'login_password' => 'required_if:account_mode,create|nullable|string|min:6|max:255',
            'patient_no' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('patients', 'patient_no')->ignore($patientId),
            ],
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:255',
            'birth_date' => 'nullable|date',
            'reported_age' => 'nullable|integer|min:0|max:150',
            'address' => 'nullable|string',
            'blood_group' => ['nullable', Rule::enum(BloodGroup::class)],
            'health_notes' => 'nullable|string',
        ];
    }
}
