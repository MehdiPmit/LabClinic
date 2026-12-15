<?php

namespace App\Http\Requests\Feedback;

use App\Enums\ComplaintStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateComplaintRequest extends FormRequest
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
            'appointment_id' => 'required|integer|exists:appointments,id',
            'message' => 'required|string|max:4000',
            'status' => ['required', Rule::enum(ComplaintStatus::class)],
            'response' => 'nullable|string|max:4000',
        ];
    }
}
