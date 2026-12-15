<?php

namespace App\DTOs\Doctor;

use App\Enums\DoctorStatus;
use Illuminate\Foundation\Http\FormRequest;

final readonly class DoctorDTO
{
    /**
     * @param  array<int, array{weekday: int, start_time: string, end_time: string, slot_minutes: int}>|null  $schedules
     */
    public function __construct(
        public ?int $userId,
        public int $departmentId,
        public string $visitFee,
        public ?string $registrationNo = null,
        public DoctorStatus $status = DoctorStatus::ACTIVE,
        public string $accountMode = 'existing',
        public ?string $name = null,
        public ?string $email = null,
        public ?string $password = null,
        public ?array $schedules = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        $schedules = null;
        if (array_key_exists('schedules', $data) && is_array($data['schedules'])) {
            $schedules = [];
            foreach ($data['schedules'] as $row) {
                if (! is_array($row)) {
                    continue;
                }

                $schedules[] = [
                    'weekday' => (int) $row['weekday'],
                    'start_time' => (string) $row['start_time'],
                    'end_time' => (string) $row['end_time'],
                    'slot_minutes' => (int) $row['slot_minutes'],
                ];
            }
        }

        return new self(
            userId: isset($data['user_id']) && $data['user_id'] !== '' ? (int) $data['user_id'] : null,
            departmentId: (int) $data['department_id'],
            visitFee: number_format((float) $data['visit_fee'], 2, '.', ''),
            registrationNo: isset($data['registration_no']) && $data['registration_no'] !== ''
                ? (string) $data['registration_no']
                : null,
            status: isset($data['status']) && $data['status'] !== ''
                ? DoctorStatus::from((string) $data['status'])
                : DoctorStatus::ACTIVE,
            accountMode: isset($data['account_mode']) && is_string($data['account_mode']) && $data['account_mode'] !== ''
                ? $data['account_mode']
                : 'existing',
            name: isset($data['name']) && is_string($data['name']) && $data['name'] !== ''
                ? trim($data['name'])
                : null,
            email: isset($data['email']) && is_string($data['email']) && $data['email'] !== ''
                ? trim($data['email'])
                : null,
            password: isset($data['password']) && is_string($data['password']) && $data['password'] !== ''
                ? $data['password']
                : null,
            schedules: $schedules,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(?int $resolvedUserId = null): array
    {
        return [
            'user_id' => $resolvedUserId ?? $this->userId,
            'department_id' => $this->departmentId,
            'registration_no' => $this->registrationNo,
            'visit_fee' => $this->visitFee,
            'status' => $this->status->value,
        ];
    }
}
