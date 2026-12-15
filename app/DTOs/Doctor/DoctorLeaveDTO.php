<?php

namespace App\DTOs\Doctor;

use Illuminate\Foundation\Http\FormRequest;

final readonly class DoctorLeaveDTO
{
    public function __construct(
        public int $doctorId,
        public string $startsAt,
        public string $endsAt,
        public ?string $reason = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            doctorId: (int) $data['doctor_id'],
            startsAt: (string) $data['starts_at'],
            endsAt: (string) $data['ends_at'],
            reason: isset($data['reason']) && $data['reason'] !== '' ? (string) $data['reason'] : null,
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
            'reason' => $this->reason,
        ];
    }
}
