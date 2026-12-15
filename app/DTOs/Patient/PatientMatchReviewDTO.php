<?php

namespace App\DTOs\Patient;

use App\Enums\PatientMatchDecision;
use Illuminate\Foundation\Http\FormRequest;

final readonly class PatientMatchReviewDTO
{
    public function __construct(
        public int $patientId,
        public int $candidateId,
        public PatientMatchDecision $decision,
    ) {}

    public static function fromRequest(FormRequest $request, ?int $patientId = null, ?int $candidateId = null): self
    {
        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new self(
            patientId: $patientId ?? (int) $data['patient_id'],
            candidateId: $candidateId ?? (int) $data['candidate_id'],
            decision: PatientMatchDecision::from((string) $data['decision']),
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'patient_id' => $this->patientId,
            'candidate_id' => $this->candidateId,
            'decision' => $this->decision->value,
        ];
    }
}
