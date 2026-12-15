<?php

namespace App\Http\Requests\QrCode;

use Illuminate\Foundation\Http\FormRequest;

class StoreQrCodeRequest extends FormRequest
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
            'patient_id' => 'nullable|integer|exists:patients,id|required_without:prescription_id',
            'prescription_id' => 'nullable|integer|exists:prescriptions,id|required_without:patient_id',
            'expires_at' => 'nullable|date|after:now',
        ];
    }
}
