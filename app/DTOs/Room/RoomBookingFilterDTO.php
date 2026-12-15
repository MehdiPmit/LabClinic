<?php

namespace App\DTOs\Room;

use App\Enums\RoomBookingStatus;
use Illuminate\Http\Request;

final readonly class RoomBookingFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $patientId = null,
        public ?int $roomId = null,
        public ?RoomBookingStatus $status = null,
        public string $orderBy = 'starts_at',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            patientId: $request->filled('patient_id') ? $request->integer('patient_id') : null,
            roomId: $request->filled('room_id') ? $request->integer('room_id') : null,
            status: $request->filled('status')
                ? RoomBookingStatus::tryFrom((string) $request->input('status'))
                : null,
            orderBy: (string) $request->input('order_by', 'starts_at'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }
}
