<?php

namespace App\DTOs\Clinical;

use Illuminate\Foundation\Http\FormRequest;

final readonly class ConsultationDTO
{
    public function __construct(
        public int $appointmentId,
        public ?string $symptoms = null,
        public ?string $observations = null,
        public ?string $diagnosis = null,
        public ?string $treatmentNotes = null,
        public bool $complete = false,
        public ?string $followUpDate = null,
        public ?string $followUpNotes = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            appointmentId: (int) $data['appointment_id'],
            symptoms: isset($data['symptoms']) && $data['symptoms'] !== '' ? (string) $data['symptoms'] : null,
            observations: isset($data['observations']) && $data['observations'] !== '' ? (string) $data['observations'] : null,
            diagnosis: isset($data['diagnosis']) && $data['diagnosis'] !== '' ? (string) $data['diagnosis'] : null,
            treatmentNotes: isset($data['treatment_notes']) && $data['treatment_notes'] !== '' ? (string) $data['treatment_notes'] : null,
            complete: (bool) ($data['complete'] ?? false),
            followUpDate: isset($data['follow_up_date']) && trim((string) $data['follow_up_date']) !== ''
                ? trim((string) $data['follow_up_date'])
                : null,
            followUpNotes: isset($data['follow_up_notes']) && trim((string) $data['follow_up_notes']) !== ''
                ? trim((string) $data['follow_up_notes'])
                : null,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'appointment_id' => $this->appointmentId,
            'symptoms' => $this->symptoms,
            'observations' => $this->observations,
            'diagnosis' => $this->diagnosis,
            'treatment_notes' => $this->treatmentNotes,
        ];
    }
}
