<?php

namespace App\DTOs\Appointment;

use App\Enums\AppointmentStatus;
use Illuminate\Http\Request;

final readonly class AppointmentFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $patientId = null,
        public ?int $doctorId = null,
        public ?AppointmentStatus $status = null,
        public ?string $fromDate = null,
        public ?string $toDate = null,
        public string $orderBy = 'requested_at',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            patientId: $request->filled('patient_id') ? $request->integer('patient_id') : null,
            doctorId: $request->filled('doctor_id') ? $request->integer('doctor_id') : null,
            status: $request->filled('status')
                ? AppointmentStatus::tryFrom((string) $request->input('status'))
                : null,
            fromDate: $request->string('from_date')->toString() ?: null,
            toDate: $request->string('to_date')->toString() ?: null,
            orderBy: (string) $request->input('order_by', 'requested_at'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }

    public function withPatientId(int $patientId): self
    {
        return new self(
            search: $this->search,
            patientId: $patientId,
            doctorId: $this->doctorId,
            status: $this->status,
            fromDate: $this->fromDate,
            toDate: $this->toDate,
            orderBy: $this->orderBy,
            orderDirection: $this->orderDirection,
            perPage: $this->perPage,
        );
    }
}
