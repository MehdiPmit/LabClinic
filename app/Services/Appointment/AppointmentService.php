<?php

namespace App\Services\Appointment;

use App\DTOs\Appointment\AppointmentDTO;
use App\DTOs\Appointment\AppointmentFilterDTO;
use App\DTOs\Appointment\AppointmentTransitionDTO;
use App\DTOs\Appointment\DeskAppointmentDTO;
use App\DTOs\Appointment\TriageAppointmentDTO;
use App\Enums\AppointmentStatus;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Enums\BillStatus;
use App\Enums\DoctorSlotStatus;
use App\Models\Appointment;
use App\Models\Bill;
use App\Models\Patient;
use App\Repositories\Contracts\AppointmentHistoryRepositoryInterface;
use App\Repositories\Contracts\AppointmentRepositoryInterface;
use App\Repositories\Contracts\BillRepositoryInterface;
use App\Repositories\Contracts\ConsultationRepositoryInterface;
use App\Repositories\Contracts\DoctorRepositoryInterface;
use App\Repositories\Contracts\DoctorSlotRepositoryInterface;
use App\Repositories\Contracts\FollowUpRepositoryInterface;
use App\Repositories\Contracts\PatientRepositoryInterface;
use App\Repositories\Contracts\PaymentRepositoryInterface;
use App\Services\Audit\AuditLogService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AppointmentService
{
    public function __construct(
        protected AppointmentRepositoryInterface $appointments,
        protected AppointmentHistoryRepositoryInterface $history,
        protected DoctorSlotRepositoryInterface $slots,
        protected DoctorRepositoryInterface $doctors,
        protected PatientRepositoryInterface $patients,
        protected FollowUpRepositoryInterface $followUps,
        protected BillRepositoryInterface $bills,
        protected PaymentRepositoryInterface $payments,
        protected ConsultationRepositoryInterface $consultations,
        protected AuditLogService $audit,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Appointment>
     */
    public function paginate(AppointmentFilterDTO $filters): LengthAwarePaginator
    {
        return $this->appointments->paginate($filters, $filters->perPage, [
            'patient',
            'doctor.user',
            'doctor.department',
            'slot',
            'activeSlot',
            'creator',
            'consultation',
            'history.oldSlot',
            'history.newSlot',
            'history.changer',
        ]);
    }

    /**
     * @return Collection<int, Appointment>
     */
    public function listForSelect(): Collection
    {
        return $this->appointments->listForSelect();
    }

    /**
     * @return Collection<int, Appointment>
     */
    public function todaySerials(): Collection
    {
        return $this->appointments->todaySerials();
    }

    /**
     * @return Collection<int, Appointment>
     */
    public function todayQueue(?int $doctorId = null): Collection
    {
        return $this->appointments->todayQueue($doctorId);
    }

    /**
     * @return Collection<int, Patient>
     */
    public function listPatients(): Collection
    {
        return $this->appointments->listPatients();
    }

    /**
     * @return array<int, array{id: int, patient_id: int, visit_date: string, notes: ?string}>
     */
    public function listPendingFollowUps(): array
    {
        return $this->followUps->listPendingSummary();
    }

    public function nextPatientNumber(): string
    {
        return $this->patients->nextPatientNumber();
    }

    /**
     * @return array{appointment: Appointment, bill: ?Bill, is_new_patient: bool, resolved_follow_ups: int}
     */
    public function deskBook(DeskAppointmentDTO $dto): array
    {
        return DB::transaction(function () use ($dto): array {
            $actorId = (int) auth()->id();
            $isNewPatient = false;
            $patient = null;

            if ($dto->patientId !== null) {
                $patient = $this->patients->findById($dto->patientId);
            } elseif ($dto->patientPhone !== null) {
                $patient = $this->patients->findByPhone($dto->patientPhone);
            }

            if ($patient === null) {
                if ($dto->patientName === null || $dto->patientPhone === null) {
                    throw ValidationException::withMessages([
                        'patient_name' => __('Patient name and phone are required for a new patient.'),
                    ]);
                }

                $patient = $this->patients->create([
                    'patient_no' => $this->patients->nextPatientNumber(),
                    'name' => $dto->patientName,
                    'phone' => $dto->patientPhone,
                    'reported_age' => $dto->patientAge,
                    'created_by' => $actorId,
                ]);

                $isNewPatient = true;
            } else {
                $isNewPatient = ! $this->appointments->hasPriorAppointments($patient->id);
            }

            $resolvedFollowUps = $this->followUps->completePendingForPatient($patient->id);

            $doctor = $this->doctors->findById($dto->doctorId, ['user', 'department']);
            if ($doctor === null) {
                throw ValidationException::withMessages([
                    'doctor_id' => __('Selected doctor was not found.'),
                ]);
            }

            $baseFee = round((float) ($dto->bookedFee ?? $doctor->visit_fee), 2);
            $discountAmount = match ($dto->discountType) {
                'fixed' => min($baseFee, max(0.0, round($dto->discountValue, 2))),
                'percent' => min($baseFee, max(0.0, round($baseFee * min(100.0, $dto->discountValue) / 100.0, 2))),
                default => 0.0,
            };
            $netPayable = max(0.0, round($baseFee - $discountAmount, 2));

            $requestedAt = $dto->requestedAt ?? now()->toDateTimeString();
            $activeSlotId = null;

            if ($dto->slotId !== null) {
                $slot = $this->slots->findByIdForUpdate($dto->slotId);

                if ($slot === null || $slot->doctor_id !== $dto->doctorId) {
                    throw ValidationException::withMessages([
                        'slot_id' => __('Selected slot does not belong to this doctor.'),
                    ]);
                }

                if (! $dto->status->releasesSlot()) {
                    if ($slot->status !== DoctorSlotStatus::AVAILABLE) {
                        throw ValidationException::withMessages([
                            'slot_id' => __('Selected slot is no longer available.'),
                        ]);
                    }

                    $this->slots->update($slot, ['status' => DoctorSlotStatus::BOOKED->value]);
                    $activeSlotId = $slot->id;
                }
            }

            $appointmentData = [
                'patient_id' => $patient->id,
                'doctor_id' => $dto->doctorId,
                'slot_id' => $dto->slotId,
                'active_slot_id' => $activeSlotId,
                'status' => $dto->status->value,
                'requested_at' => $requestedAt,
                'booked_fee' => number_format($netPayable, 2, '.', ''),
                'created_by' => $actorId,
            ];

            if ($dto->status === AppointmentStatus::CHECKED_IN) {
                $appointmentData['checked_in_at'] = now();
                $appointmentData['queue_no'] = $this->appointments->nextQueueNumberForDate(
                    $requestedAt,
                );
            }

            $appointment = $this->appointments->create($appointmentData);

            $this->history->create([
                'appointment_id' => $appointment->id,
                'old_slot_id' => null,
                'new_slot_id' => $dto->slotId,
                'status' => $appointment->status->value,
                'reason' => $dto->reason,
                'changed_by' => $actorId,
            ]);

            $this->audit->record(
                AuditEvent::APPOINTMENT_STATUS_CHANGED,
                $appointment,
                [
                    'to' => $appointment->status->value,
                    'slot_id' => $appointment->slot_id,
                    'queue_no' => $appointment->queue_no,
                ],
                actor: auth()->user(),
                channel: AuditLogName::DOMAIN,
            );

            $bill = null;

            if ($dto->collectPayment && ($baseFee > 0 || $dto->payments !== [])) {
                $paidTotal = round(
                    array_reduce(
                        $dto->payments,
                        fn (float $carry, array $item): float => $carry + $item['amount'],
                        0.0,
                    ),
                    2,
                );

                if ($paidTotal > $netPayable + 0.009) {
                    throw ValidationException::withMessages([
                        'payments' => __('Collected payments exceed net consultation fee.'),
                    ]);
                }

                $billStatus = $paidTotal >= $netPayable - 0.009
                    ? BillStatus::PAID
                    : ($paidTotal > 0 ? BillStatus::PARTIAL : BillStatus::ISSUED);

                $bill = $this->bills->create([
                    'patient_id' => $patient->id,
                    'bill_no' => $this->bills->nextBillNumber(),
                    'status' => $billStatus->value,
                    'issued_at' => now(),
                    'discount' => number_format($discountAmount, 2, '.', ''),
                    'created_by' => $actorId,
                ]);

                $doctorName = $doctor->user->name ?? ('#'.$doctor->id);
                $this->bills->createItems($bill, [
                    [
                        'service_id' => null,
                        'appointment_id' => $appointment->id,
                        'room_booking_id' => null,
                        'description' => __('Consultation Fee - :doctor', ['doctor' => $doctorName]),
                        'quantity' => '1.00',
                        'unit_price' => number_format($baseFee, 2, '.', ''),
                    ],
                ]);

                foreach ($dto->payments as $split) {
                    $payment = $this->payments->create([
                        'bill_id' => $bill->id,
                        'receipt_no' => $this->payments->nextReceiptNumber(),
                        'amount' => number_format($split['amount'], 2, '.', ''),
                        'method' => $split['method']->value,
                        'reference' => $split['reference'],
                        'paid_at' => now(),
                        'received_by' => $actorId,
                    ]);

                    $this->audit->record(
                        AuditEvent::PAYMENT_RECEIVED,
                        $payment,
                        [
                            'bill_id' => $bill->id,
                            'receipt_no' => $payment->receipt_no,
                            'amount' => $payment->amount,
                            'method' => $payment->method->value,
                        ],
                        actor: auth()->user(),
                        channel: AuditLogName::DOMAIN,
                    );
                }

                $bill->load(['patient', 'creator', 'items.service', 'payments.refunds', 'payments.receiver']);
            }

            $appointment->load([
                'patient',
                'doctor.user',
                'doctor.department',
                'slot',
                'activeSlot',
                'history.changer',
            ]);

            return [
                'appointment' => $appointment,
                'bill' => $bill,
                'is_new_patient' => $isNewPatient,
                'resolved_follow_ups' => $resolvedFollowUps,
            ];
        });
    }

    public function create(AppointmentDTO $dto): Appointment
    {
        return DB::transaction(function () use ($dto): Appointment {
            $data = $dto->toArray();
            $data['created_by'] = (int) auth()->id();

            if ($data['booked_fee'] === null) {
                $doctor = $this->doctors->findById($dto->doctorId);
                $data['booked_fee'] = $doctor?->visit_fee;
            }

            $activeSlotId = null;

            if ($dto->slotId !== null) {
                $slot = $this->slots->findByIdForUpdate($dto->slotId);

                if ($slot === null || $slot->doctor_id !== $dto->doctorId) {
                    throw ValidationException::withMessages([
                        'slot_id' => __('Selected slot does not belong to this doctor.'),
                    ]);
                }

                if (! $dto->status->releasesSlot()) {
                    if ($slot->status !== DoctorSlotStatus::AVAILABLE) {
                        throw ValidationException::withMessages([
                            'slot_id' => __('Selected slot is no longer available.'),
                        ]);
                    }

                    $this->slots->update($slot, ['status' => DoctorSlotStatus::BOOKED->value]);
                    $activeSlotId = $slot->id;
                }
            }

            $data['active_slot_id'] = $activeSlotId;

            if ($dto->status === AppointmentStatus::CHECKED_IN) {
                $data['checked_in_at'] = now();
                $data['queue_no'] = $this->appointments->nextQueueNumberForDate(
                    $dto->requestedAt,
                );
            }

            $appointment = $this->appointments->create($data);

            if ($this->shouldResolveFollowUps($appointment->status)) {
                $this->followUps->completePendingForPatient($appointment->patient_id);
            }

            $this->history->create([
                'appointment_id' => $appointment->id,
                'old_slot_id' => null,
                'new_slot_id' => $dto->slotId,
                'status' => $appointment->status->value,
                'reason' => $dto->reason,
                'changed_by' => (int) auth()->id(),
            ]);

            $this->audit->record(
                AuditEvent::APPOINTMENT_STATUS_CHANGED,
                $appointment,
                [
                    'to' => $appointment->status->value,
                    'slot_id' => $appointment->slot_id,
                ],
                actor: auth()->user(),
                channel: AuditLogName::DOMAIN,
            );

            return $appointment->load(['patient', 'doctor.user', 'slot', 'activeSlot', 'history.changer']);
        });
    }

    public function update(Appointment $appointment, AppointmentDTO $dto): Appointment
    {
        return DB::transaction(function () use ($appointment, $dto): Appointment {
            $oldSlotId = $appointment->active_slot_id ?? $appointment->slot_id;
            $previousStatus = $appointment->status;
            $data = $dto->toArray();

            $newActiveSlotId = $appointment->active_slot_id;

            if ($dto->slotId !== $appointment->slot_id) {
                if ($appointment->active_slot_id !== null) {
                    $previousSlot = $this->slots->findByIdForUpdate($appointment->active_slot_id);
                    if ($previousSlot !== null) {
                        $this->slots->update($previousSlot, ['status' => DoctorSlotStatus::AVAILABLE->value]);
                    }
                    $newActiveSlotId = null;
                }

                if ($dto->slotId !== null && ! $dto->status->releasesSlot()) {
                    $nextSlot = $this->slots->findByIdForUpdate($dto->slotId);
                    if ($nextSlot === null || $nextSlot->doctor_id !== $dto->doctorId) {
                        throw ValidationException::withMessages([
                            'slot_id' => __('Selected slot does not belong to this doctor.'),
                        ]);
                    }
                    if ($nextSlot->status !== DoctorSlotStatus::AVAILABLE) {
                        throw ValidationException::withMessages([
                            'slot_id' => __('Selected slot is no longer available.'),
                        ]);
                    }
                    $this->slots->update($nextSlot, ['status' => DoctorSlotStatus::BOOKED->value]);
                    $newActiveSlotId = $nextSlot->id;
                }
            } elseif ($dto->status->releasesSlot() && $appointment->active_slot_id !== null) {
                $activeSlot = $this->slots->findByIdForUpdate($appointment->active_slot_id);
                if ($activeSlot !== null) {
                    $this->slots->update($activeSlot, ['status' => DoctorSlotStatus::AVAILABLE->value]);
                }
                $newActiveSlotId = null;
            }

            $data['active_slot_id'] = $newActiveSlotId;

            if ($dto->status === AppointmentStatus::CHECKED_IN && $appointment->checked_in_at === null) {
                $data['checked_in_at'] = now();
                $data['queue_no'] ??= $this->appointments->nextQueueNumberForDate(
                    $dto->requestedAt,
                );
            }

            $updated = $this->appointments->update($appointment, $data);

            if ($this->shouldResolveFollowUps($updated->status)) {
                $this->followUps->completePendingForPatient($updated->patient_id);
            }

            if ($previousStatus !== $updated->status || $oldSlotId !== $dto->slotId) {
                $this->history->create([
                    'appointment_id' => $updated->id,
                    'old_slot_id' => $oldSlotId,
                    'new_slot_id' => $dto->slotId,
                    'status' => $updated->status->value,
                    'reason' => $dto->reason,
                    'changed_by' => (int) auth()->id(),
                ]);

                $this->audit->record(
                    AuditEvent::APPOINTMENT_STATUS_CHANGED,
                    $updated,
                    [
                        'from' => $previousStatus->value,
                        'to' => $updated->status->value,
                        'reason' => $dto->reason,
                    ],
                    actor: auth()->user(),
                    channel: AuditLogName::DOMAIN,
                );
            }

            return $updated->load(['patient', 'doctor.user', 'slot', 'activeSlot', 'history.changer']);
        });
    }

    public function transition(Appointment $appointment, AppointmentTransitionDTO $dto): Appointment
    {
        return DB::transaction(function () use ($appointment, $dto): Appointment {
            $oldSlotId = $appointment->active_slot_id ?? $appointment->slot_id;
            $previousStatus = $appointment->status;
            $updates = [
                'status' => $dto->status->value,
            ];

            if ($dto->newSlotId !== null && $dto->newSlotId !== $appointment->slot_id) {
                if ($appointment->active_slot_id !== null) {
                    $previousSlot = $this->slots->findByIdForUpdate($appointment->active_slot_id);
                    if ($previousSlot !== null) {
                        $this->slots->update($previousSlot, ['status' => DoctorSlotStatus::AVAILABLE->value]);
                    }
                }

                $newSlot = $this->slots->findByIdForUpdate($dto->newSlotId);
                if ($newSlot === null || $newSlot->doctor_id !== $appointment->doctor_id) {
                    throw ValidationException::withMessages([
                        'new_slot_id' => __('Selected slot does not belong to this doctor.'),
                    ]);
                }
                if ($newSlot->status !== DoctorSlotStatus::AVAILABLE) {
                    throw ValidationException::withMessages([
                        'new_slot_id' => __('Selected slot is no longer available.'),
                    ]);
                }

                $this->slots->update($newSlot, ['status' => DoctorSlotStatus::BOOKED->value]);
                $updates['slot_id'] = $newSlot->id;
                $updates['active_slot_id'] = $newSlot->id;
            }

            if ($dto->status->releasesSlot()) {
                $slotToReleaseId = $updates['active_slot_id'] ?? $appointment->active_slot_id;
                if ($slotToReleaseId !== null) {
                    $slotToRelease = $this->slots->findByIdForUpdate((int) $slotToReleaseId);
                    if ($slotToRelease !== null) {
                        $this->slots->update($slotToRelease, ['status' => DoctorSlotStatus::AVAILABLE->value]);
                    }
                }
                $updates['active_slot_id'] = null;
            }

            if (in_array($dto->status, [AppointmentStatus::CHECKED_IN, AppointmentStatus::READY_FOR_DOCTOR], true)) {
                $updates['checked_in_at'] = $appointment->checked_in_at ?? now();
                $updates['queue_no'] = $dto->queueNo
                    ?? $appointment->queue_no
                    ?? $this->appointments->nextQueueNumberForDate(
                        $appointment->requested_at->toDateTimeString(),
                    );
            }

            $updated = $this->appointments->update($appointment, $updates);

            if ($this->shouldResolveFollowUps($updated->status)) {
                $this->followUps->completePendingForPatient($updated->patient_id);
            }

            $this->history->create([
                'appointment_id' => $updated->id,
                'old_slot_id' => $oldSlotId,
                'new_slot_id' => $updated->slot_id,
                'status' => $updated->status->value,
                'reason' => $dto->reason,
                'changed_by' => (int) auth()->id(),
            ]);

            $this->audit->record(
                AuditEvent::APPOINTMENT_STATUS_CHANGED,
                $updated,
                [
                    'from' => $previousStatus->value,
                    'to' => $updated->status->value,
                    'reason' => $dto->reason,
                ],
                actor: auth()->user(),
                channel: AuditLogName::DOMAIN,
            );

            return $updated->load(['patient', 'doctor.user', 'slot', 'activeSlot', 'history.changer']);
        });
    }

    public function triage(Appointment $appointment, TriageAppointmentDTO $dto): Appointment
    {
        return DB::transaction(function () use ($appointment, $dto): Appointment {
            $consultation = $this->consultations->findByAppointmentId($appointment->id);
            $triageData = [
                'symptoms' => $dto->symptoms,
                'observations' => $dto->observations,
            ];

            if ($consultation !== null) {
                $this->consultations->update($consultation, $triageData);
            } else {
                $this->consultations->create([
                    'appointment_id' => $appointment->id,
                    ...$triageData,
                ]);
            }

            $shouldAdvanceToReady = $dto->sendToDoctor
                && ! in_array($appointment->status, [
                    AppointmentStatus::READY_FOR_DOCTOR,
                    AppointmentStatus::IN_CONSULTATION,
                    AppointmentStatus::COMPLETED,
                ], true);

            if ($shouldAdvanceToReady) {
                $previousStatus = $appointment->status;
                $queueNo = $appointment->queue_no
                    ?? $this->appointments->nextQueueNumberForDate(
                        $appointment->requested_at->toDateTimeString(),
                    );

                $appointment = $this->appointments->update($appointment, [
                    'status' => AppointmentStatus::READY_FOR_DOCTOR->value,
                    'checked_in_at' => $appointment->checked_in_at ?? now(),
                    'queue_no' => $queueNo,
                ]);

                $this->followUps->completePendingForPatient($appointment->patient_id);

                $this->history->create([
                    'appointment_id' => $appointment->id,
                    'old_slot_id' => $appointment->slot_id,
                    'new_slot_id' => $appointment->slot_id,
                    'status' => AppointmentStatus::READY_FOR_DOCTOR->value,
                    'reason' => __('Pre-visit triage completed'),
                    'changed_by' => (int) auth()->id(),
                ]);

                $this->audit->record(
                    AuditEvent::APPOINTMENT_STATUS_CHANGED,
                    $appointment,
                    [
                        'from' => $previousStatus->value,
                        'to' => AppointmentStatus::READY_FOR_DOCTOR->value,
                        'reason' => 'Pre-visit triage completed',
                    ],
                    actor: auth()->user(),
                    channel: AuditLogName::DOMAIN,
                );
            }

            return $appointment->load(['patient', 'doctor.user', 'slot', 'activeSlot', 'consultation']);
        });
    }

    private function shouldResolveFollowUps(AppointmentStatus $status): bool
    {
        return in_array($status, [
            AppointmentStatus::CHECKED_IN,
            AppointmentStatus::READY_FOR_DOCTOR,
            AppointmentStatus::IN_CONSULTATION,
            AppointmentStatus::COMPLETED,
        ], true);
    }

    public function delete(Appointment $appointment): bool
    {
        return DB::transaction(function () use ($appointment): bool {
            if ($appointment->active_slot_id !== null) {
                $slot = $this->slots->findByIdForUpdate($appointment->active_slot_id);
                if ($slot !== null) {
                    $this->slots->update($slot, ['status' => DoctorSlotStatus::AVAILABLE->value]);
                }
            }

            return $this->appointments->delete($appointment);
        });
    }
}
