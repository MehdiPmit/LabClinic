<?php

namespace App\DTOs\Room;

use Illuminate\Foundation\Http\FormRequest;

final readonly class RoomBookingServiceItemDTO
{
    public function __construct(
        public ?int $serviceId,
        public string $serviceName,
        public float $quantity = 1.0,
        public float $unitPrice = 0.0,
        public ?string $notes = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            serviceId: isset($data['service_id']) && $data['service_id'] !== '' ? (int) $data['service_id'] : null,
            serviceName: trim((string) $data['service_name']),
            quantity: isset($data['quantity']) ? (float) $data['quantity'] : 1.0,
            unitPrice: isset($data['unit_price']) ? (float) $data['unit_price'] : 0.0,
            notes: isset($data['notes']) && trim((string) $data['notes']) !== '' ? trim((string) $data['notes']) : null,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'service_id' => $this->serviceId,
            'service_name' => $this->serviceName,
            'quantity' => number_format($this->quantity, 2, '.', ''),
            'unit_price' => number_format($this->unitPrice, 2, '.', ''),
            'notes' => $this->notes,
        ];
    }
}
