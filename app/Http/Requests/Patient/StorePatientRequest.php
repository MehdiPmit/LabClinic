<?php

namespace App\Http\Requests\Patient;

use App\Enums\BloodGroup;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePatientRequest extends FormRequest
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
        return [
            'account_mode' => 'nullable|string|in:none,link,create',
            'user_id' => 'nullable|integer|exists:users,id|unique:patients,user_id',
            'login_email' => 'required_if:account_mode,create|nullable|string|email|max:255|unique:users,email',
            'login_password' => 'required_if:account_mode,create|nullable|string|min:6|max:255',
            'patient_no' => 'nullable|string|max:255|unique:patients,patient_no',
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
