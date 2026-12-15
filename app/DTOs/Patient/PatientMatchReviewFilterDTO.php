<?php

namespace App\DTOs\Patient;

use App\Enums\PatientMatchDecision;
use Illuminate\Http\Request;

final readonly class PatientMatchReviewFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $patientId = null,
        public ?PatientMatchDecision $decision = null,
        public string $orderBy = 'created_at',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            patientId: $request->filled('patient_id') ? $request->integer('patient_id') : null,
            decision: $request->filled('decision')
                ? PatientMatchDecision::tryFrom((string) $request->input('decision'))
                : null,
            orderBy: (string) $request->input('order_by', 'created_at'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }
}
