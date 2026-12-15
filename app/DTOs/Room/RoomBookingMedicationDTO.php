<?php

namespace App\DTOs\Room;

use Illuminate\Foundation\Http\FormRequest;

final readonly class RoomBookingMedicationDTO
{
    public function __construct(
        public ?int $medicineId,
        public string $medicineName,
        public ?string $dose = null,
        public ?string $frequency = null,
        public float $quantity = 1.0,
        public float $unitPrice = 0.0,
        public ?string $instructions = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            medicineId: isset($data['medicine_id']) && $data['medicine_id'] !== '' ? (int) $data['medicine_id'] : null,
            medicineName: trim((string) $data['medicine_name']),
            dose: isset($data['dose']) && trim((string) $data['dose']) !== '' ? trim((string) $data['dose']) : null,
            frequency: isset($data['frequency']) && trim((string) $data['frequency']) !== '' ? trim((string) $data['frequency']) : null,
            quantity: isset($data['quantity']) ? (float) $data['quantity'] : 1.0,
            unitPrice: isset($data['unit_price']) ? (float) $data['unit_price'] : 0.0,
            instructions: isset($data['instructions']) && trim((string) $data['instructions']) !== '' ? trim((string) $data['instructions']) : null,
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
            'quantity' => number_format($this->quantity, 2, '.', ''),
            'unit_price' => number_format($this->unitPrice, 2, '.', ''),
            'instructions' => $this->instructions,
        ];
    }
}
