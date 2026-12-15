<?php

namespace App\DTOs\Patient;

use App\Enums\BloodGroup;
use Illuminate\Foundation\Http\FormRequest;

final readonly class PatientDTO
{
    public function __construct(
        public string $name,
        public string $phone,
        public ?int $userId = null,
        public ?string $patientNo = null,
        public ?string $birthDate = null,
        public ?int $reportedAge = null,
        public ?string $address = null,
        public ?BloodGroup $bloodGroup = null,
        public ?string $healthNotes = null,
        public string $accountMode = 'link',
        public ?string $loginEmail = null,
        public ?string $loginPassword = null,
    ) {}

    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            name: (string) $data['name'],
            phone: (string) $data['phone'],
            userId: isset($data['user_id']) && $data['user_id'] !== '' ? (int) $data['user_id'] : null,
            patientNo: isset($data['patient_no']) && $data['patient_no'] !== '' ? (string) $data['patient_no'] : null,
            birthDate: isset($data['birth_date']) && $data['birth_date'] !== '' ? (string) $data['birth_date'] : null,
            reportedAge: isset($data['reported_age']) && $data['reported_age'] !== '' ? (int) $data['reported_age'] : null,
            address: isset($data['address']) && $data['address'] !== '' ? (string) $data['address'] : null,
            bloodGroup: isset($data['blood_group']) && $data['blood_group'] !== ''
                ? BloodGroup::from((string) $data['blood_group'])
                : null,
            healthNotes: isset($data['health_notes']) && $data['health_notes'] !== '' ? (string) $data['health_notes'] : null,
            accountMode: isset($data['account_mode']) && $data['account_mode'] !== ''
                ? (string) $data['account_mode']
                : 'link',
            loginEmail: isset($data['login_email']) && $data['login_email'] !== '' ? (string) $data['login_email'] : null,
            loginPassword: isset($data['login_password']) && $data['login_password'] !== '' ? (string) $data['login_password'] : null,
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(?int $resolvedUserId = null): array
    {
        $attributes = [
            'user_id' => $resolvedUserId ?? ($this->accountMode === 'none' ? null : $this->userId),
            'name' => $this->name,
            'phone' => $this->phone,
            'birth_date' => $this->birthDate,
            'reported_age' => $this->reportedAge,
            'address' => $this->address,
            'blood_group' => $this->bloodGroup?->value,
            'health_notes' => $this->healthNotes,
        ];

        if ($this->patientNo !== null) {
            $attributes['patient_no'] = $this->patientNo;
        }

        return $attributes;
    }
}
