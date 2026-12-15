<?php

namespace App\DTOs\Room;

use App\Enums\BedStatus;
use Illuminate\Foundation\Http\FormRequest;

final readonly class BedDTO
{
    public function __construct(
        public int $roomId,
        public string $bedNo,
        public string $dailyCharge,
        public BedStatus $status = BedStatus::AVAILABLE,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            roomId: (int) $data['room_id'],
            bedNo: (string) $data['bed_no'],
            dailyCharge: number_format((float) $data['daily_charge'], 2, '.', ''),
            status: isset($data['status']) && $data['status'] !== ''
                ? BedStatus::from((string) $data['status'])
                : BedStatus::AVAILABLE,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'room_id' => $this->roomId,
            'bed_no' => $this->bedNo,
            'daily_charge' => $this->dailyCharge,
            'status' => $this->status->value,
        ];
    }
}
