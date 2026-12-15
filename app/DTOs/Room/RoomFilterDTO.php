<?php

namespace App\DTOs\Room;

use App\Enums\RoomStatus;
use Illuminate\Http\Request;

final readonly class RoomFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $roomTypeId = null,
        public ?RoomStatus $status = null,
        public string $orderBy = 'room_no',
        public string $orderDirection = 'asc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            roomTypeId: $request->filled('room_type_id') ? $request->integer('room_type_id') : null,
            status: $request->filled('status')
                ? RoomStatus::tryFrom((string) $request->input('status'))
                : null,
            orderBy: (string) $request->input('order_by', 'room_no'),
            orderDirection: (string) $request->input('order_direction', 'asc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }
}
