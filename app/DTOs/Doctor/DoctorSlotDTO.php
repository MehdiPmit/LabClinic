<?php

namespace App\DTOs\Doctor;

use App\Enums\DoctorSlotStatus;
use Illuminate\Foundation\Http\FormRequest;

final readonly class DoctorSlotDTO
{
    public function __construct(
        public int $doctorId,
        public string $startsAt,
        public string $endsAt,
        public DoctorSlotStatus $status = DoctorSlotStatus::AVAILABLE,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            doctorId: (int) $data['doctor_id'],
            startsAt: (string) $data['starts_at'],
            endsAt: (string) $data['ends_at'],
            status: isset($data['status']) && $data['status'] !== ''
                ? DoctorSlotStatus::from((string) $data['status'])
                : DoctorSlotStatus::AVAILABLE,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'doctor_id' => $this->doctorId,
            'starts_at' => $this->startsAt,
            'ends_at' => $this->endsAt,
            'status' => $this->status->value,
        ];
    }
}
