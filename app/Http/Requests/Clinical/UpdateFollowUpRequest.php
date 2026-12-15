<?php

namespace App\Http\Requests\Clinical;

use App\Enums\FollowUpStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateFollowUpRequest extends FormRequest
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
            'consultation_id' => 'required|integer|exists:consultations,id',
            'visit_date' => 'required|date',
            'status' => ['required', Rule::enum(FollowUpStatus::class)],
            'notes' => 'nullable|string',
        ];
    }
}
