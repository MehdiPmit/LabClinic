<?php

namespace App\DTOs\Clinical;

final readonly class PrescriptionItemDTO
{
    public function __construct(
        public string $medicineName,
        public string $dose,
        public string $frequency,
        public string $duration,
        public ?int $medicineId = null,
        public ?string $instructions = null,
        public ?string $informationUrl = null,
    ) {}

    /**
     * @param  array<string, mixed>  $item
     */
    public static function fromArray(array $item): self
    {
        return new self(
            medicineName: (string) $item['medicine_name'],
            dose: (string) $item['dose'],
            frequency: (string) $item['frequency'],
            duration: (string) $item['duration'],
            medicineId: isset($item['medicine_id']) && $item['medicine_id'] !== '' ? (int) $item['medicine_id'] : null,
            instructions: isset($item['instructions']) && $item['instructions'] !== '' ? (string) $item['instructions'] : null,
            informationUrl: isset($item['information_url']) && $item['information_url'] !== '' ? (string) $item['information_url'] : null,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'medicine_id' => $this->medicineId,
            'medicine_name' => $this->medicineName,
            'dose' => $this->dose,
            'frequency' => $this->frequency,
            'duration' => $this->duration,
            'instructions' => $this->instructions,
            'information_url' => $this->informationUrl,
        ];
    }
}
