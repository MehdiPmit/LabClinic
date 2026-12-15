<?php

namespace App\DTOs\Room;

use Illuminate\Http\Request;

final readonly class RoomBlockFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $roomId = null,
        public string $orderBy = 'starts_at',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            roomId: $request->filled('room_id') ? $request->integer('room_id') : null,
            orderBy: (string) $request->input('order_by', 'starts_at'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }
}
