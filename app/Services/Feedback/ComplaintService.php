<?php

namespace App\Services\Feedback;

use App\DTOs\Feedback\ComplaintDTO;
use App\DTOs\Feedback\ComplaintFilterDTO;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Enums\ComplaintStatus;
use App\Models\Complaint;
use App\Repositories\Contracts\ComplaintRepositoryInterface;
use App\Services\Audit\AuditLogService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class ComplaintService
{
    public function __construct(
        protected ComplaintRepositoryInterface $complaints,
        protected AuditLogService $audit,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Complaint>
     */
    public function paginate(ComplaintFilterDTO $filters): LengthAwarePaginator
    {
        return $this->complaints->paginate($filters, $filters->perPage, [
            'appointment.patient',
            'appointment.doctor.user',
            'handler',
        ]);
    }

    public function create(ComplaintDTO $dto): Complaint
    {
        return DB::transaction(function () use ($dto): Complaint {
            $data = $dto->toArray();

            if (in_array($dto->status, [ComplaintStatus::RESOLVED, ComplaintStatus::CLOSED], true)) {
                $data['handled_by'] = (int) auth()->id();
                $data['resolved_at'] = now();
            } elseif ($dto->status === ComplaintStatus::IN_PROGRESS || $dto->response !== null) {
                $data['handled_by'] = (int) auth()->id();
            }

            $complaint = $this->complaints->create($data);

            return $complaint->load(['appointment.patient', 'appointment.doctor.user', 'handler']);
        });
    }

    public function update(Complaint $complaint, ComplaintDTO $dto): Complaint
    {
        return DB::transaction(function () use ($complaint, $dto): Complaint {
            $previousStatus = $complaint->status;
            $data = $dto->toArray();

            if ($dto->status !== ComplaintStatus::OPEN || $dto->response !== null) {
                $data['handled_by'] = $complaint->handled_by ?? (int) auth()->id();
            }

            if (in_array($dto->status, [ComplaintStatus::RESOLVED, ComplaintStatus::CLOSED], true)) {
                $data['resolved_at'] = $complaint->resolved_at ?? now();
                $data['handled_by'] = (int) auth()->id();
            } elseif ($dto->status === ComplaintStatus::OPEN) {
                $data['resolved_at'] = null;
            }

            $updated = $this->complaints->update($complaint, $data);

            if ($previousStatus !== $updated->status || $dto->response !== null) {
                $this->audit->record(
                    AuditEvent::COMPLAINT_HANDLED,
                    $updated,
                    [
                        'from' => $previousStatus->value,
                        'to' => $updated->status->value,
                    ],
                    actor: auth()->user(),
                    channel: AuditLogName::DOMAIN,
                );
            }

            return $updated->load(['appointment.patient', 'appointment.doctor.user', 'handler']);
        });
    }

    public function delete(Complaint $complaint): bool
    {
        return DB::transaction(fn (): bool => $this->complaints->delete($complaint));
    }
}
