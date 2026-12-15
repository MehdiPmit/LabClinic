<?php

namespace App\DTOs\Doctor;

use Illuminate\Foundation\Http\FormRequest;

final readonly class DoctorScheduleDTO
{
    public function __construct(
        public int $doctorId,
        public int $weekday,
        public string $startTime,
        public string $endTime,
        public int $slotMinutes,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            doctorId: (int) $data['doctor_id'],
            weekday: (int) $data['weekday'],
            startTime: (string) $data['start_time'],
            endTime: (string) $data['end_time'],
            slotMinutes: (int) $data['slot_minutes'],
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'doctor_id' => $this->doctorId,
            'weekday' => $this->weekday,
            'start_time' => $this->startTime,
            'end_time' => $this->endTime,
            'slot_minutes' => $this->slotMinutes,
        ];
    }
}
