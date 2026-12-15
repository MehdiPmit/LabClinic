<?php

namespace App\DTOs\Doctor;

use Illuminate\Foundation\Http\FormRequest;

final readonly class GenerateDoctorSlotsDTO
{
    public function __construct(
        public int $doctorId,
        public string $fromDate,
        public string $toDate,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            doctorId: (int) $data['doctor_id'],
            fromDate: (string) $data['from_date'],
            toDate: (string) $data['to_date'],
        );
    }
}
