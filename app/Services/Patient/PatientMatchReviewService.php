<?php

namespace App\Services\Patient;

use App\DTOs\Patient\PatientMatchReviewDTO;
use App\DTOs\Patient\PatientMatchReviewFilterDTO;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Models\PatientMatchReview;
use App\Repositories\Contracts\PatientMatchReviewRepositoryInterface;
use App\Services\Audit\AuditLogService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class PatientMatchReviewService
{
    public function __construct(
        protected PatientMatchReviewRepositoryInterface $reviews,
        protected AuditLogService $audit,
    ) {}

    /**
     * @return LengthAwarePaginator<int, PatientMatchReview>
     */
    public function paginate(PatientMatchReviewFilterDTO $filters): LengthAwarePaginator
    {
        return $this->reviews->paginate($filters, $filters->perPage, [
            'patient',
            'candidate',
            'reviewer',
        ]);
    }

    public function find(int $id): ?PatientMatchReview
    {
        return $this->reviews->findById($id, [
            'patient',
            'candidate',
            'reviewer',
        ]);
    }

    /**
     * Record a staff review decision for a potential duplicate patient match.
     */
    public function create(PatientMatchReviewDTO $dto): PatientMatchReview
    {
        if ($dto->patientId === $dto->candidateId) {
            throw new InvalidArgumentException(__('A patient cannot be matched against themselves.'));
        }

        return DB::transaction(function () use ($dto): PatientMatchReview {
            $data = $dto->toArray();
            $data['reviewed_by'] = (int) auth()->id();

            $review = $this->reviews->create($data);

            $this->audit->record(
                AuditEvent::PATIENT_MATCH_REVIEWED,
                $review,
                [
                    'patient_id' => $dto->patientId,
                    'candidate_id' => $dto->candidateId,
                    'decision' => $dto->decision->value,
                ],
                actor: auth()->user(),
                channel: AuditLogName::DOMAIN,
            );

            return $review->load(['patient', 'candidate', 'reviewer']);
        });
    }

    /**
     * Update a match review's decision.
     */
    public function update(PatientMatchReview $review, PatientMatchReviewDTO $dto): PatientMatchReview
    {
        if ($dto->patientId === $dto->candidateId) {
            throw new InvalidArgumentException(__('A patient cannot be matched against themselves.'));
        }

        return DB::transaction(function () use ($review, $dto): PatientMatchReview {
            $previousDecision = $review->decision->value;

            $updated = $this->reviews->update($review, [
                'decision' => $dto->decision->value,
                'reviewed_by' => (int) auth()->id(),
            ]);

            $this->audit->record(
                AuditEvent::PATIENT_MATCH_REVIEWED,
                $updated,
                [
                    'patient_id' => $updated->patient_id,
                    'candidate_id' => $updated->candidate_id,
                    'from' => $previousDecision,
                    'to' => $dto->decision->value,
                ],
                actor: auth()->user(),
                channel: AuditLogName::DOMAIN,
            );

            return $updated->load(['patient', 'candidate', 'reviewer']);
        });
    }

    public function delete(PatientMatchReview $review): bool
    {
        return DB::transaction(fn (): bool => $this->reviews->delete($review));
    }
}
