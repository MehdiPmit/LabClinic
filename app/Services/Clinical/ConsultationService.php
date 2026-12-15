<?php

namespace App\Services\Clinical;

use App\DTOs\Clinical\ConsultationDTO;
use App\DTOs\Clinical\ConsultationFilterDTO;
use App\Enums\AppointmentStatus;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Enums\FollowUpStatus;
use App\Models\Consultation;
use App\Models\PatientReport;
use App\Repositories\Contracts\AppointmentRepositoryInterface;
use App\Repositories\Contracts\ConsultationRepositoryInterface;
use App\Repositories\Contracts\FollowUpRepositoryInterface;
use App\Repositories\Contracts\PatientReportRepositoryInterface;
use App\Services\Audit\AuditLogService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class ConsultationService
{
    public function __construct(
        protected ConsultationRepositoryInterface $consultations,
        protected AppointmentRepositoryInterface $appointments,
        protected FollowUpRepositoryInterface $followUps,
        protected PatientReportRepositoryInterface $reports,
        protected AuditLogService $audit,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Consultation>
     */
    public function paginate(ConsultationFilterDTO $filters): LengthAwarePaginator
    {
        return $this->consultations->paginate($filters, $filters->perPage, [
            'appointment.patient',
            'appointment.doctor.user',
            'appointment.doctor.department',
            'prescriptions',
            'followUps',
            'patientReports',
        ]);
    }

    /**
     * @return Collection<int, Consultation>
     */
    public function listForSelect(): Collection
    {
        return $this->consultations->listForSelect();
    }

    /**
     * @param  array<int, int>  $patientIds
     * @return array<int, array{consultations: Collection<int, Consultation>, reports: Collection<int, PatientReport>}>
     */
    public function patientHistories(array $patientIds): array
    {
        if ($patientIds === []) {
            return [];
        }

        $consultationsByPatient = $this->consultations
            ->listByPatientIds($patientIds)
            ->groupBy(fn (Consultation $consultation): int => (int) $consultation->appointment->patient_id);

        $reportsByPatient = $this->reports
            ->listByPatientIds($patientIds)
            ->groupBy(fn (PatientReport $report): int => (int) $report->patient_id);

        $histories = [];

        foreach ($patientIds as $patientId) {
            /** @var Collection<int, Consultation> $patientConsultations */
            $patientConsultations = $consultationsByPatient->get($patientId, new Collection);
            /** @var Collection<int, PatientReport> $patientReports */
            $patientReports = $reportsByPatient->get($patientId, new Collection);

            $histories[$patientId] = [
                'consultations' => $patientConsultations,
                'reports' => $patientReports,
            ];
        }

        return $histories;
    }

    public function create(ConsultationDTO $dto): Consultation
    {
        return DB::transaction(function () use ($dto): Consultation {
            $data = $dto->toArray();

            if ($dto->complete) {
                $data['completed_at'] = now();
            }

            $consultation = $this->consultations->create($data);

            $appointment = $this->appointments->findById($dto->appointmentId);
            if ($appointment !== null) {
                $targetStatus = $dto->complete
                    ? AppointmentStatus::COMPLETED
                    : AppointmentStatus::IN_CONSULTATION;
                $this->appointments->update($appointment, ['status' => $targetStatus->value]);
            }

            $this->syncFollowUp($consultation, $dto);

            if ($dto->complete) {
                $this->audit->record(
                    AuditEvent::CONSULTATION_COMPLETED,
                    $consultation,
                    ['appointment_id' => $dto->appointmentId],
                    actor: auth()->user(),
                    channel: AuditLogName::DOMAIN,
                );
            }

            return $consultation->load(['appointment.patient', 'appointment.doctor.user', 'followUps']);
        });
    }

    public function update(Consultation $consultation, ConsultationDTO $dto): Consultation
    {
        return DB::transaction(function () use ($consultation, $dto): Consultation {
            $wasCompleted = $consultation->completed_at !== null;
            $data = $dto->toArray();

            if ($dto->complete && ! $wasCompleted) {
                $data['completed_at'] = now();
            }

            $updated = $this->consultations->update($consultation, $data);

            $this->syncFollowUp($updated, $dto);

            if ($dto->complete && ! $wasCompleted) {
                $appointment = $this->appointments->findById($updated->appointment_id);
                if ($appointment !== null) {
                    $this->appointments->update($appointment, ['status' => AppointmentStatus::COMPLETED->value]);
                }

                $this->audit->record(
                    AuditEvent::CONSULTATION_COMPLETED,
                    $updated,
                    ['appointment_id' => $updated->appointment_id],
                    actor: auth()->user(),
                    channel: AuditLogName::DOMAIN,
                );
            }

            return $updated->load(['appointment.patient', 'appointment.doctor.user', 'followUps']);
        });
    }

    public function delete(Consultation $consultation): bool
    {
        return DB::transaction(fn (): bool => $this->consultations->delete($consultation));
    }

    private function syncFollowUp(Consultation $consultation, ConsultationDTO $dto): void
    {
        if ($dto->followUpDate === null) {
            return;
        }

        $existingPending = $this->followUps->findPendingByConsultationId($consultation->id);

        if ($existingPending !== null) {
            $this->followUps->update($existingPending, [
                'visit_date' => $dto->followUpDate,
                'notes' => $dto->followUpNotes,
            ]);

            return;
        }

        $this->followUps->create([
            'consultation_id' => $consultation->id,
            'visit_date' => $dto->followUpDate,
            'status' => FollowUpStatus::PENDING->value,
            'notes' => $dto->followUpNotes,
        ]);
    }
}
