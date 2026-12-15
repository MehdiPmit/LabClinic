<?php

namespace App\Services\Clinical;

use App\DTOs\Clinical\MedicationScheduleDTO;
use App\DTOs\Clinical\MedicationScheduleFilterDTO;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Models\MedicationSchedule;
use App\Models\PrescriptionItem;
use App\Repositories\Contracts\MedicationScheduleRepositoryInterface;
use App\Services\Audit\AuditLogService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class MedicationScheduleService
{
    public function __construct(
        protected MedicationScheduleRepositoryInterface $schedules,
        protected AuditLogService $audit,
    ) {}

    /**
     * @return LengthAwarePaginator<int, MedicationSchedule>
     */
    public function paginate(MedicationScheduleFilterDTO $filters): LengthAwarePaginator
    {
        return $this->schedules->paginate($filters, $filters->perPage, [
            'prescriptionItem.prescription.consultation.appointment.patient',
            'prescriptionItem.prescription.consultation.appointment.doctor.user',
            'prescriptionItem.medicine',
            'creator',
            'times',
        ]);
    }

    /**
     * @return Collection<int, PrescriptionItem>
     */
    public function listPrescriptionItemsForSelect(): Collection
    {
        return $this->schedules->listPrescriptionItemsForSelect();
    }

    public function create(MedicationScheduleDTO $dto): MedicationSchedule
    {
        return DB::transaction(function () use ($dto): MedicationSchedule {
            $data = $dto->toArray();
            $data['created_by'] = (int) auth()->id();

            $schedule = $this->schedules->create($data);
            $this->schedules->createTimes($schedule, $dto->takingTimes);

            $this->audit->record(
                AuditEvent::MEDICATION_SCHEDULE_CREATED,
                $schedule,
                [
                    'prescription_item_id' => $schedule->prescription_item_id,
                    'times_count' => count($dto->takingTimes),
                ],
                actor: auth()->user(),
                channel: AuditLogName::DOMAIN,
            );

            return $schedule->load([
                'prescriptionItem.prescription.consultation.appointment.patient',
                'creator',
                'times',
            ]);
        });
    }

    public function update(MedicationSchedule $schedule, MedicationScheduleDTO $dto): MedicationSchedule
    {
        return DB::transaction(function () use ($schedule, $dto): MedicationSchedule {
            $updated = $this->schedules->update($schedule, $dto->toArray());

            $this->schedules->deleteTimes($updated);
            $this->schedules->createTimes($updated, $dto->takingTimes);

            return $updated->load([
                'prescriptionItem.prescription.consultation.appointment.patient',
                'creator',
                'times',
            ]);
        });
    }

    public function delete(MedicationSchedule $schedule): bool
    {
        return DB::transaction(function () use ($schedule): bool {
            $this->schedules->deleteTimes($schedule);

            return $this->schedules->delete($schedule);
        });
    }
}
