<?php

namespace App\Http\Requests\Clinical;

use App\Enums\MedicineStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMedicineRequest extends FormRequest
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
            'name' => 'required|string|max:255',
            'mrp_price' => 'nullable|numeric|min:0|max:9999999999.99',
            'pack_size' => 'nullable|integer|min:1|max:100000',
            'piece_price' => 'nullable|numeric|min:0|max:9999999999.99',
            'information_url' => 'nullable|url|max:255',
            'status' => ['required', Rule::enum(MedicineStatus::class)],
        ];
    }
}
