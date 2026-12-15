<?php

namespace App\DTOs\Clinical;

use Illuminate\Http\Request;

final readonly class PatientReportFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $patientId = null,
        public ?int $consultationId = null,
        public string $orderBy = 'report_date',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            patientId: $request->filled('patient_id') ? $request->integer('patient_id') : null,
            consultationId: $request->filled('consultation_id') ? $request->integer('consultation_id') : null,
            orderBy: (string) $request->input('order_by', 'report_date'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }

    public function withPatientId(int $patientId): self
    {
        return new self(
            search: $this->search,
            patientId: $patientId,
            consultationId: $this->consultationId,
            orderBy: $this->orderBy,
            orderDirection: $this->orderDirection,
            perPage: $this->perPage,
        );
    }
}
