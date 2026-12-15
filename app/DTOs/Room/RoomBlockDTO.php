<?php

namespace App\DTOs\Room;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;

final readonly class RoomBlockDTO
{
    public function __construct(
        public int $roomId,
        public string $startsAt,
        public string $endsAt,
        public ?int $bedId = null,
        public ?string $reason = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            roomId: (int) $data['room_id'],
            startsAt: self::normalizeDateTime((string) $data['starts_at']),
            endsAt: self::normalizeDateTime((string) $data['ends_at']),
            bedId: isset($data['bed_id']) && $data['bed_id'] !== '' ? (int) $data['bed_id'] : null,
            reason: isset($data['reason']) && $data['reason'] !== '' ? (string) $data['reason'] : null,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'room_id' => $this->roomId,
            'bed_id' => $this->bedId,
            'starts_at' => $this->startsAt,
            'ends_at' => $this->endsAt,
            'reason' => $this->reason,
        ];
    }

    private static function normalizeDateTime(string $value): string
    {
        /** @var string $timezone */
        $timezone = config('app.timezone', 'UTC');

        return Carbon::parse($value)->timezone($timezone)->format('Y-m-d H:i:s');
    }
}
