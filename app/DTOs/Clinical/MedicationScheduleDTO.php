<?php

namespace App\DTOs\Clinical;

use App\Enums\MedicationScheduleStatus;
use Illuminate\Foundation\Http\FormRequest;

final readonly class MedicationScheduleDTO
{
    /**
     * @param  array<int, string>  $takingTimes
     */
    public function __construct(
        public int $prescriptionItemId,
        public string $startDate,
        public string $endDate,
        public MedicationScheduleStatus $status = MedicationScheduleStatus::ACTIVE,
        public array $takingTimes = [],
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        $rawTimes = is_array($data['taking_times'] ?? null) ? $data['taking_times'] : [];
        $takingTimes = [];
        foreach ($rawTimes as $time) {
            if (! is_string($time) || $time === '') {
                continue;
            }

            $takingTimes[] = strlen($time) === 5 ? $time.':00' : $time;
        }
        $takingTimes = array_values(array_unique($takingTimes));

        return new self(
            prescriptionItemId: (int) $data['prescription_item_id'],
            startDate: (string) $data['start_date'],
            endDate: (string) $data['end_date'],
            status: isset($data['status']) && $data['status'] !== ''
                ? MedicationScheduleStatus::from((string) $data['status'])
                : MedicationScheduleStatus::ACTIVE,
            takingTimes: $takingTimes,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'prescription_item_id' => $this->prescriptionItemId,
            'start_date' => $this->startDate,
            'end_date' => $this->endDate,
            'status' => $this->status->value,
        ];
    }
}
