<?php

namespace App\Services\Feedback;

use App\DTOs\Feedback\DoctorReviewDTO;
use App\DTOs\Feedback\DoctorReviewFilterDTO;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Enums\DoctorReviewStatus;
use App\Models\DoctorReview;
use App\Repositories\Contracts\DoctorReviewRepositoryInterface;
use App\Services\Audit\AuditLogService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class DoctorReviewService
{
    public function __construct(
        protected DoctorReviewRepositoryInterface $reviews,
        protected AuditLogService $audit,
    ) {}

    /**
     * @return LengthAwarePaginator<int, DoctorReview>
     */
    public function paginate(DoctorReviewFilterDTO $filters): LengthAwarePaginator
    {
        return $this->reviews->paginate($filters, $filters->perPage, [
            'appointment.patient',
            'appointment.doctor.user',
            'appointment.doctor.department',
        ]);
    }

    public function create(DoctorReviewDTO $dto): DoctorReview
    {
        return DB::transaction(function () use ($dto): DoctorReview {
            $review = $this->reviews->create($dto->toArray());

            return $review->load(['appointment.patient', 'appointment.doctor.user', 'appointment.doctor.department']);
        });
    }

    public function update(DoctorReview $review, DoctorReviewDTO $dto): DoctorReview
    {
        return DB::transaction(function () use ($review, $dto): DoctorReview {
            $previousStatus = $review->status;
            $updated = $this->reviews->update($review, $dto->toArray());

            if ($previousStatus !== $updated->status) {
                $this->audit->record(
                    AuditEvent::DOCTOR_REVIEW_MODERATED,
                    $updated,
                    [
                        'from' => $previousStatus->value,
                        'to' => $updated->status->value,
                    ],
                    actor: auth()->user(),
                    channel: AuditLogName::DOMAIN,
                );
            }

            return $updated->load(['appointment.patient', 'appointment.doctor.user', 'appointment.doctor.department']);
        });
    }

    public function moderate(DoctorReview $review, DoctorReviewStatus $status): DoctorReview
    {
        return DB::transaction(function () use ($review, $status): DoctorReview {
            $previousStatus = $review->status;
            $updated = $this->reviews->update($review, ['status' => $status->value]);

            $this->audit->record(
                AuditEvent::DOCTOR_REVIEW_MODERATED,
                $updated,
                [
                    'from' => $previousStatus->value,
                    'to' => $updated->status->value,
                ],
                actor: auth()->user(),
                channel: AuditLogName::DOMAIN,
            );

            return $updated->load(['appointment.patient', 'appointment.doctor.user', 'appointment.doctor.department']);
        });
    }

    public function delete(DoctorReview $review): bool
    {
        return DB::transaction(fn (): bool => $this->reviews->delete($review));
    }
}
