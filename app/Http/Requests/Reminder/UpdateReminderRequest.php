<?php

namespace App\Http\Requests\Reminder;

use App\Enums\ReminderKind;
use App\Enums\ReminderStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateReminderRequest extends FormRequest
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
            'appointment_id' => 'nullable|integer|exists:appointments,id',
            'follow_up_id' => 'nullable|integer|exists:follow_ups,id',
            'medication_time_id' => 'nullable|integer|exists:medication_times,id',
            'kind' => ['required', Rule::enum(ReminderKind::class)],
            'send_at' => 'required|date',
            'status' => ['required', Rule::enum(ReminderStatus::class)],
        ];
    }
}
