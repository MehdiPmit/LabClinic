<?php

namespace App\DTOs\Clinical;

use Illuminate\Http\Request;

final readonly class ConsultationFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $appointmentId = null,
        public ?int $patientId = null,
        public ?bool $completed = null,
        public string $orderBy = 'created_at',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        $completed = null;
        if ($request->filled('completed')) {
            $completed = filter_var($request->input('completed'), FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
        }

        return new self(
            search: $request->string('search')->toString() ?: null,
            appointmentId: $request->filled('appointment_id') ? $request->integer('appointment_id') : null,
            completed: $completed,
            orderBy: (string) $request->input('order_by', 'created_at'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }

    public function withPatientId(int $patientId): self
    {
        return new self(
            search: $this->search,
            appointmentId: $this->appointmentId,
            patientId: $patientId,
            completed: $this->completed,
            orderBy: $this->orderBy,
            orderDirection: $this->orderDirection,
            perPage: $this->perPage,
        );
    }
}
