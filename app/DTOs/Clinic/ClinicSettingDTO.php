<?php

namespace App\DTOs\Clinic;

use Illuminate\Foundation\Http\FormRequest;

final readonly class ClinicSettingDTO
{
    public function __construct(
        public string $clinicName,
        public string $address,
        public string $phone,
        public string $ambulancePhone,
        public ?string $latitude = null,
        public ?string $longitude = null,
        public ?string $prescriptionHeader = null,
        public ?string $receiptHeader = null,
        public int $visitReminderMinutes = 120,
        public int $followupReminderMinutes = 1440,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            clinicName: (string) $data['clinic_name'],
            address: (string) $data['address'],
            phone: (string) $data['phone'],
            ambulancePhone: (string) $data['ambulance_phone'],
            latitude: isset($data['latitude']) && $data['latitude'] !== '' ? number_format((float) $data['latitude'], 7, '.', '') : null,
            longitude: isset($data['longitude']) && $data['longitude'] !== '' ? number_format((float) $data['longitude'], 7, '.', '') : null,
            prescriptionHeader: isset($data['prescription_header']) && $data['prescription_header'] !== '' ? (string) $data['prescription_header'] : null,
            receiptHeader: isset($data['receipt_header']) && $data['receipt_header'] !== '' ? (string) $data['receipt_header'] : null,
            visitReminderMinutes: (int) ($data['visit_reminder_minutes'] ?? 120),
            followupReminderMinutes: (int) ($data['followup_reminder_minutes'] ?? 1440),
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'clinic_name' => $this->clinicName,
            'address' => $this->address,
            'phone' => $this->phone,
            'ambulance_phone' => $this->ambulancePhone,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'prescription_header' => $this->prescriptionHeader,
            'receipt_header' => $this->receiptHeader,
            'visit_reminder_minutes' => $this->visitReminderMinutes,
            'followup_reminder_minutes' => $this->followupReminderMinutes,
        ];
    }
}
