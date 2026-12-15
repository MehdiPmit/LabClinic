<?php

namespace App\DTOs\Feedback;

use App\Enums\DoctorReviewStatus;
use Illuminate\Http\Request;

final readonly class DoctorReviewFilterDTO
{
    public function __construct(
        public ?string $search = null,
        public ?int $doctorId = null,
        public ?int $patientId = null,
        public ?DoctorReviewStatus $status = null,
        public ?int $rating = null,
        public string $orderBy = 'created_at',
        public string $orderDirection = 'desc',
        public int $perPage = 15,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            search: $request->string('search')->toString() ?: null,
            doctorId: $request->filled('doctor_id') ? $request->integer('doctor_id') : null,
            patientId: $request->filled('patient_id') ? $request->integer('patient_id') : null,
            status: $request->filled('status')
                ? DoctorReviewStatus::tryFrom((string) $request->input('status'))
                : null,
            rating: $request->filled('rating') ? $request->integer('rating') : null,
            orderBy: (string) $request->input('order_by', 'created_at'),
            orderDirection: (string) $request->input('order_direction', 'desc'),
            perPage: max(1, min($request->integer('per_page', 15), 100)),
        );
    }

    public function withPatientId(int $patientId): self
    {
        return new self(
            search: $this->search,
            doctorId: $this->doctorId,
            patientId: $patientId,
            status: $this->status,
            rating: $this->rating,
            orderBy: $this->orderBy,
            orderDirection: $this->orderDirection,
            perPage: $this->perPage,
        );
    }
}
