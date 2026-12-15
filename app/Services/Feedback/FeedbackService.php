<?php

namespace App\Services\Feedback;

use App\DTOs\Feedback\FeedbackDTO;
use App\DTOs\Feedback\FeedbackFilterDTO;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Models\Feedback;
use App\Repositories\Contracts\FeedbackRepositoryInterface;
use App\Services\Audit\AuditLogService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class FeedbackService
{
    public function __construct(
        protected FeedbackRepositoryInterface $feedback,
        protected AuditLogService $audit,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Feedback>
     */
    public function paginate(FeedbackFilterDTO $filters): LengthAwarePaginator
    {
        return $this->feedback->paginate($filters, $filters->perPage, [
            'patient',
            'reviewer',
        ]);
    }

    public function create(FeedbackDTO $dto): Feedback
    {
        return DB::transaction(function () use ($dto): Feedback {
            $data = $dto->toArray();

            if ($dto->markReviewed) {
                $data['reviewed_at'] = now();
                $data['reviewed_by'] = (int) auth()->id();
            }

            $item = $this->feedback->create($data);

            return $item->load(['patient', 'reviewer']);
        });
    }

    public function update(Feedback $feedback, FeedbackDTO $dto): Feedback
    {
        return DB::transaction(function () use ($feedback, $dto): Feedback {
            $wasReviewed = $feedback->reviewed_at !== null;
            $data = $dto->toArray();

            if ($dto->markReviewed && ! $wasReviewed) {
                $data['reviewed_at'] = now();
                $data['reviewed_by'] = (int) auth()->id();
            } elseif (! $dto->markReviewed) {
                $data['reviewed_at'] = null;
                $data['reviewed_by'] = null;
            }

            $updated = $this->feedback->update($feedback, $data);

            if (! $wasReviewed && $updated->reviewed_at !== null) {
                $this->audit->record(
                    AuditEvent::FEEDBACK_REVIEWED,
                    $updated,
                    ['rating' => $updated->rating],
                    actor: auth()->user(),
                    channel: AuditLogName::DOMAIN,
                );
            }

            return $updated->load(['patient', 'reviewer']);
        });
    }

    public function markReviewed(Feedback $feedback): Feedback
    {
        return DB::transaction(function () use ($feedback): Feedback {
            $updated = $this->feedback->update($feedback, [
                'reviewed_at' => $feedback->reviewed_at ?? now(),
                'reviewed_by' => $feedback->reviewed_by ?? (int) auth()->id(),
            ]);

            $this->audit->record(
                AuditEvent::FEEDBACK_REVIEWED,
                $updated,
                ['rating' => $updated->rating],
                actor: auth()->user(),
                channel: AuditLogName::DOMAIN,
            );

            return $updated->load(['patient', 'reviewer']);
        });
    }

    public function delete(Feedback $feedback): bool
    {
        return DB::transaction(fn (): bool => $this->feedback->delete($feedback));
    }
}
