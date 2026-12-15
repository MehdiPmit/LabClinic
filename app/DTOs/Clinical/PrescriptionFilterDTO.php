<?php

namespace App\DTOs\Clinical;

use App\Enums\PrescriptionStatus;
use Illuminate\Http\Request;

final readonly class PrescriptionFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $consultationId = null,
        public ?int $patientId = null,
        public ?PrescriptionStatus $status = null,
        public string $orderBy = 'issued_at',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            consultationId: $request->filled('consultation_id') ? $request->integer('consultation_id') : null,
            status: $request->filled('status')
                ? PrescriptionStatus::tryFrom((string) $request->input('status'))
                : null,
            orderBy: (string) $request->input('order_by', 'issued_at'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }

    public function withPatientId(int $patientId): self
    {
        return new self(
            search: $this->search,
            consultationId: $this->consultationId,
            patientId: $patientId,
            status: $this->status,
            orderBy: $this->orderBy,
            orderDirection: $this->orderDirection,
            perPage: $this->perPage,
        );
    }
}
