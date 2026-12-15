<?php

namespace App\DTOs\Clinical;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;

final readonly class PatientReportDTO
{
    public function __construct(
        public int $patientId,
        public string $title,
        public string $reportDate,
        public ?int $consultationId = null,
        public ?int $roomBookingId = null,
        public ?string $storageKey = null,
        public ?string $mimeType = null,
        public ?string $sharedAt = null,
        public ?UploadedFile $file = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            patientId: (int) $data['patient_id'],
            title: (string) $data['title'],
            reportDate: (string) $data['report_date'],
            consultationId: isset($data['consultation_id']) && $data['consultation_id'] !== ''
                ? (int) $data['consultation_id']
                : null,
            roomBookingId: isset($data['room_booking_id']) && $data['room_booking_id'] !== ''
                ? (int) $data['room_booking_id']
                : null,
            storageKey: isset($data['storage_key']) && $data['storage_key'] !== ''
                ? (string) $data['storage_key']
                : null,
            mimeType: isset($data['mime_type']) && $data['mime_type'] !== ''
                ? (string) $data['mime_type']
                : null,
            sharedAt: isset($data['shared_at']) && $data['shared_at'] !== ''
                ? (string) $data['shared_at']
                : null,
            file: $request->file('file'),
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        $attributes = [
            'patient_id' => $this->patientId,
            'consultation_id' => $this->consultationId,
            'room_booking_id' => $this->roomBookingId,
            'title' => $this->title,
            'report_date' => $this->reportDate,
            'shared_at' => $this->sharedAt,
        ];

        if ($this->storageKey !== null) {
            $attributes['storage_key'] = $this->storageKey;
        }

        if ($this->mimeType !== null) {
            $attributes['mime_type'] = $this->mimeType;
        }

        return $attributes;
    }
}
