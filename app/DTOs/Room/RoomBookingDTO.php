<?php

namespace App\DTOs\Room;

use App\Enums\RoomBookingStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;

final readonly class RoomBookingDTO
{
    public function __construct(
        public int $patientId,
        public int $roomId,
        public string $startsAt,
        public string $endsAt,
        public ?int $bedId = null,
        public ?int $doctorId = null,
        public ?string $dailyCharge = null,
        public RoomBookingStatus $status = RoomBookingStatus::RESERVED,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            patientId: (int) $data['patient_id'],
            roomId: (int) $data['room_id'],
            startsAt: self::normalizeDateTime((string) $data['starts_at']),
            endsAt: self::normalizeDateTime((string) $data['ends_at']),
            bedId: isset($data['bed_id']) && $data['bed_id'] !== '' ? (int) $data['bed_id'] : null,
            doctorId: isset($data['doctor_id']) && $data['doctor_id'] !== '' ? (int) $data['doctor_id'] : null,
            dailyCharge: isset($data['daily_charge']) && $data['daily_charge'] !== ''
                ? number_format((float) $data['daily_charge'], 2, '.', '')
                : null,
            status: isset($data['status']) && $data['status'] !== ''
                ? RoomBookingStatus::from((string) $data['status'])
                : RoomBookingStatus::RESERVED,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        $attributes = [
            'patient_id' => $this->patientId,
            'room_id' => $this->roomId,
            'bed_id' => $this->bedId,
            'doctor_id' => $this->doctorId,
            'starts_at' => $this->startsAt,
            'ends_at' => $this->endsAt,
            'status' => $this->status->value,
        ];

        if ($this->dailyCharge !== null) {
            $attributes['daily_charge'] = $this->dailyCharge;
        }

        return $attributes;
    }

    private static function normalizeDateTime(string $value): string
    {
        /** @var string $timezone */
        $timezone = config('app.timezone', 'UTC');

        return Carbon::parse($value)->timezone($timezone)->format('Y-m-d H:i:s');
    }
}
