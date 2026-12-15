<?php

namespace App\DTOs\Room;

use App\Enums\BedStatus;
use Illuminate\Http\Request;

final readonly class BedFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $roomId = null,
        public ?BedStatus $status = null,
        public string $orderBy = 'bed_no',
        public string $orderDirection = 'asc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            roomId: $request->filled('room_id') ? $request->integer('room_id') : null,
            status: $request->filled('status')
                ? BedStatus::tryFrom((string) $request->input('status'))
                : null,
            orderBy: (string) $request->input('order_by', 'bed_no'),
            orderDirection: (string) $request->input('order_direction', 'asc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }
}
