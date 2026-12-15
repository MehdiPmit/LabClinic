<?php

namespace App\DTOs\Billing;

final readonly class BillItemDTO
{
    public function __construct(
        public string $description,
        public string $quantity,
        public string $unitPrice,
        public ?int $serviceId = null,
        public ?int $appointmentId = null,
        public ?int $roomBookingId = null,
    ) {}

    /**
     * @param  array<string, mixed>  $item
     */
    public static function fromArray(array $item): self
    {
        return new self(
            description: (string) $item['description'],
            quantity: number_format((float) $item['quantity'], 3, '.', ''),
            unitPrice: number_format((float) $item['unit_price'], 2, '.', ''),
            serviceId: isset($item['service_id']) && $item['service_id'] !== '' ? (int) $item['service_id'] : null,
            appointmentId: isset($item['appointment_id']) && $item['appointment_id'] !== '' ? (int) $item['appointment_id'] : null,
            roomBookingId: isset($item['room_booking_id']) && $item['room_booking_id'] !== '' ? (int) $item['room_booking_id'] : null,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'service_id' => $this->serviceId,
            'appointment_id' => $this->appointmentId,
            'room_booking_id' => $this->roomBookingId,
            'description' => $this->description,
            'quantity' => $this->quantity,
            'unit_price' => $this->unitPrice,
        ];
    }
}
