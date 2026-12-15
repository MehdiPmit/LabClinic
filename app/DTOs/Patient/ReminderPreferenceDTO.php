<?php

namespace App\DTOs\Patient;

use Illuminate\Foundation\Http\FormRequest;

final readonly class ReminderPreferenceDTO
{
    public function __construct(
        public int $patientId,
        public bool $medicineSms,
        public bool $visitSms,
        public bool $followupSms,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            patientId: (int) $data['patient_id'],
            medicineSms: (bool) $data['medicine_sms'],
            visitSms: (bool) $data['visit_sms'],
            followupSms: (bool) $data['followup_sms'],
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'patient_id' => $this->patientId,
            'medicine_sms' => $this->medicineSms,
            'visit_sms' => $this->visitSms,
            'followup_sms' => $this->followupSms,
        ];
    }
}
