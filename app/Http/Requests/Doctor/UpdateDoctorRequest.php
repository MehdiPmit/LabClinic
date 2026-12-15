<?php

namespace App\Http\Requests\Doctor;

use App\Enums\DoctorStatus;
use App\Models\Doctor;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateDoctorRequest extends FormRequest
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
        /** @var Doctor|int|string|null $doctor */
        $doctor = $this->route('doctor');
        $doctorId = $doctor instanceof Doctor ? $doctor->id : $doctor;
        $userId = $doctor instanceof Doctor ? $doctor->user_id : $this->input('user_id');

        return [
            'user_id' => [
                'nullable',
                'integer',
                'exists:users,id',
                Rule::unique('doctors', 'user_id')->ignore($doctorId),
            ],
            'name' => 'required|string|max:255',
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($userId),
            ],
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
