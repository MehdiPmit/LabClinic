<?php

namespace App\DTOs\Room;

use App\Enums\RoomStatus;
use Illuminate\Foundation\Http\FormRequest;

final readonly class RoomDTO
{
    public function __construct(
        public int $roomTypeId,
        public string $roomNo,
        public string $dailyCharge,
        public RoomStatus $status = RoomStatus::AVAILABLE,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            roomTypeId: (int) $data['room_type_id'],
            roomNo: (string) $data['room_no'],
            dailyCharge: number_format((float) $data['daily_charge'], 2, '.', ''),
            status: isset($data['status']) && $data['status'] !== ''
                ? RoomStatus::from((string) $data['status'])
                : RoomStatus::AVAILABLE,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'room_type_id' => $this->roomTypeId,
            'room_no' => $this->roomNo,
            'daily_charge' => $this->dailyCharge,
            'status' => $this->status->value,
        ];
    }
}
