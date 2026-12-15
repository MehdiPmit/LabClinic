<?php

namespace App\DTOs\Appointment;

use Illuminate\Foundation\Http\FormRequest;

readonly class TriageAppointmentDTO
{
    public function __construct(
        public ?string $symptoms = null,
        public ?string $observations = null,
        public bool $sendToDoctor = true,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            symptoms: isset($data['symptoms']) && trim((string) $data['symptoms']) !== ''
                ? trim((string) $data['symptoms'])
                : null,
            observations: isset($data['observations']) && trim((string) $data['observations']) !== ''
                ? trim((string) $data['observations'])
                : null,
            sendToDoctor: (bool) ($data['send_to_doctor'] ?? true),
        );
    }
}
