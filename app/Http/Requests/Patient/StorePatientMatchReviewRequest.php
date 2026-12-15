<?php

namespace App\Http\Requests\Patient;

use App\Enums\PatientMatchDecision;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePatientMatchReviewRequest extends FormRequest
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
            'patient_id' => 'required|integer|exists:patients,id|different:candidate_id',
            'candidate_id' => 'required|integer|exists:patients,id|different:patient_id',
            'decision' => ['required', Rule::enum(PatientMatchDecision::class)],
        ];
    }
}
