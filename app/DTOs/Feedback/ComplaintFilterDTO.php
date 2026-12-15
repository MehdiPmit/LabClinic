<?php

namespace App\DTOs\Feedback;

use App\Enums\ComplaintStatus;
use Illuminate\Http\Request;

final readonly class ComplaintFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $patientId = null,
        public ?ComplaintStatus $status = null,
        public string $orderBy = 'created_at',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            patientId: $request->filled('patient_id') ? $request->integer('patient_id') : null,
            status: $request->filled('status')
                ? ComplaintStatus::tryFrom((string) $request->input('status'))
                : null,
            orderBy: (string) $request->input('order_by', 'created_at'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }

    public function withPatientId(int $patientId): self
    {
        return new self(
            search: $this->search,
            patientId: $patientId,
            status: $this->status,
            orderBy: $this->orderBy,
            orderDirection: $this->orderDirection,
            perPage: $this->perPage,
        );
    }
}
