<?php

namespace App\Http\Requests\Doctor;

use App\Enums\DoctorStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreDoctorRequest extends FormRequest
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
            'account_mode' => 'nullable|string|in:existing,create',
            'user_id' => 'required_unless:account_mode,create|nullable|integer|exists:users,id|unique:doctors,user_id',
            'name' => 'required_if:account_mode,create|nullable|string|max:255',
            'email' => 'required_if:account_mode,create|nullable|string|email|max:255|unique:users,email',
            'password' => 'nullable|string|min:6|max:255',
            'department_id' => 'required|integer|exists:departments,id',
            'registration_no' => 'nullable|string|max:255',
            'visit_fee' => 'required|numeric|min:0|max:9999999999.99',
            'status' => ['required', Rule::enum(DoctorStatus::class)],
            'schedules' => 'nullable|array|max:35',
            'schedules.*.weekday' => 'required|integer|min:0|max:6',
            'schedules.*.start_time' => 'required|date_format:H:i',
            'schedules.*.end_time' => 'required|date_format:H:i',
            'schedules.*.slot_minutes' => 'required|integer|min:5|max:480',
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $schedules = $this->input('schedules');
                if (! is_array($schedules)) {
                    return;
                }

                foreach ($schedules as $index => $schedule) {
                    if (! is_array($schedule)) {
                        continue;
                    }

                    $startTime = $schedule['start_time'] ?? null;
                    $endTime = $schedule['end_time'] ?? null;

                    if (
                        is_string($startTime)
                        && is_string($endTime)
                        && $startTime !== ''
                        && $endTime !== ''
                        && $endTime <= $startTime
                    ) {
                        $validator->errors()->add(
                            "schedules.{$index}.end_time",
                            __('End time must be after start time.'),
                        );
                    }
                }
            },
        ];
    }
}
