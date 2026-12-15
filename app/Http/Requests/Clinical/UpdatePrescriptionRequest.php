<?php

namespace App\Http\Requests\Clinical;

use App\Enums\PrescriptionStatus;
use App\Models\Prescription;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePrescriptionRequest extends FormRequest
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
        /** @var Prescription|int|string|null $prescription */
        $prescription = $this->route('prescription');
        $prescriptionId = $prescription instanceof Prescription ? $prescription->id : $prescription;

        return [
            'consultation_id' => 'required|integer|exists:consultations,id',
            'prescription_no' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('prescriptions', 'prescription_no')->ignore($prescriptionId),
            ],
            'issued_at' => 'required|date',
            'status' => ['required', Rule::enum(PrescriptionStatus::class)],
            'shared_at' => 'nullable|date',
            'items' => 'required|array|min:1',
            'items.*.medicine_id' => 'nullable|integer|exists:medicines,id',
            'items.*.medicine_name' => 'required|string|max:255',
            'items.*.dose' => 'required|string|max:255',
            'items.*.frequency' => 'required|string|max:255',
            'items.*.duration' => 'required|string|max:255',
            'items.*.instructions' => 'nullable|string',
            'items.*.information_url' => 'nullable|url|max:255',
        ];
    }
}
