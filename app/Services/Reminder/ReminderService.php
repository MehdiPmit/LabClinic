<?php

namespace App\Services\Reminder;

use App\DTOs\Reminder\ReminderDTO;
use App\DTOs\Reminder\ReminderFilterDTO;
use App\Enums\AuditEvent;
use App\Enums\AuditLogName;
use App\Enums\ReminderKind;
use App\Enums\ReminderStatus;
use App\Enums\SmsAttemptStatus;
use App\Models\Reminder;
use App\Repositories\Contracts\ClinicSettingRepositoryInterface;
use App\Repositories\Contracts\ReminderRepositoryInterface;
use App\Repositories\Contracts\SmsAttemptRepositoryInterface;
use App\Services\Audit\AuditLogService;
use App\Services\Communication\SmsGatewayService;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class ReminderService
{
    public function __construct(
        protected ReminderRepositoryInterface $reminders,
        protected SmsAttemptRepositoryInterface $attempts,
        protected ClinicSettingRepositoryInterface $clinicSettings,
        protected SmsGatewayService $smsGateway,
        protected AuditLogService $audit,
    ) {}

    /**
     * @return LengthAwarePaginator<int, Reminder>
     */
    public function paginate(ReminderFilterDTO $filters): LengthAwarePaginator
    {
        return $this->reminders->paginate($filters, $filters->perPage, [
            'patient.reminderPreference',
            'appointment.doctor.user',
            'followUp',
            'medicationTime.schedule.prescriptionItem',
            'smsAttempts',
        ]);
    }

    public function create(ReminderDTO $dto): Reminder
    {
        return DB::transaction(function () use ($dto): Reminder {
            $reminder = $this->reminders->create($dto->toArray());

            return $reminder->load(['patient', 'appointment', 'followUp', 'medicationTime.schedule.prescriptionItem']);
        });
    }

    public function update(Reminder $reminder, ReminderDTO $dto): Reminder
    {
        return DB::transaction(function () use ($reminder, $dto): Reminder {
            $data = $dto->toArray();
            if ($dto->dedupeKey === null) {
                $data['dedupe_key'] = $reminder->dedupe_key;
            }

            $updated = $this->reminders->update($reminder, $data);

            return $updated->load(['patient', 'appointment', 'followUp', 'medicationTime.schedule.prescriptionItem']);
        });
    }

    public function delete(Reminder $reminder): bool
    {
        return DB::transaction(fn (): bool => $this->reminders->delete($reminder));
    }

    /**
     * Generate upcoming visit, follow-up, and active medication reminders idempotently.
     */
    public function generateUpcoming(): int
    {
        return DB::transaction(function (): int {
            $now = CarbonImmutable::now();
            $settings = $this->clinicSettings->current();
            $visitLeadMinutes = $settings !== null ? $settings->visit_reminder_minutes : 120;
            $followUpLeadMinutes = $settings !== null ? $settings->followup_reminder_minutes : 1440;

            $created = 0;

            // 1. Appointment visit reminders
            $appointments = $this->reminders->upcomingConfirmedAppointments($now, $now->addDays(3));
            foreach ($appointments as $appointment) {
                $pref = $appointment->patient->reminderPreference;
                if ($pref !== null && ! $pref->visit_sms) {
                    continue;
                }

                $startsAt = $appointment->slot !== null ? $appointment->slot->starts_at : $appointment->requested_at;
                $sendAt = CarbonImmutable::instance($startsAt)->subMinutes($visitLeadMinutes);
                $dedupeKey = "visit:{$appointment->id}:{$sendAt->format('YmdHi')}";

                if ($this->reminders->findByDedupeKey($dedupeKey) !== null) {
                    continue;
                }

                $this->reminders->create([
                    'patient_id' => $appointment->patient_id,
                    'appointment_id' => $appointment->id,
                    'follow_up_id' => null,
                    'medication_time_id' => null,
                    'kind' => ReminderKind::APPOINTMENT_VISIT->value,
                    'send_at' => $sendAt->isPast() ? $now : $sendAt,
                    'status' => ReminderStatus::PENDING->value,
                    'dedupe_key' => $dedupeKey,
                ]);
                $created++;
            }

            // 2. Follow-up visit reminders
            $followUps = $this->reminders->upcomingPendingFollowUps($now, $now->addDays(3));
            foreach ($followUps as $followUp) {
                $patient = $followUp->consultation->appointment->patient;
                $pref = $patient->reminderPreference;
                if ($pref !== null && ! $pref->followup_sms) {
                    continue;
                }

                $sendAt = CarbonImmutable::parse($followUp->visit_date->toDateString().' 09:00:00')
                    ->subMinutes($followUpLeadMinutes);
                $dedupeKey = "followup:{$followUp->id}:{$followUp->visit_date->format('Ymd')}";

                if ($this->reminders->findByDedupeKey($dedupeKey) !== null) {
                    continue;
                }

                $this->reminders->create([
                    'patient_id' => $patient->id,
                    'appointment_id' => $followUp->consultation->appointment_id,
                    'follow_up_id' => $followUp->id,
                    'medication_time_id' => null,
                    'kind' => ReminderKind::FOLLOW_UP->value,
                    'send_at' => $sendAt->isPast() ? $now : $sendAt,
                    'status' => ReminderStatus::PENDING->value,
                    'dedupe_key' => $dedupeKey,
                ]);
                $created++;
            }

            // 3. Today's active medication time reminders
            $medTimes = $this->reminders->activeMedicationTimes($now);
            foreach ($medTimes as $medTime) {
                $patient = $medTime->schedule->prescriptionItem->prescription->consultation->appointment->patient;
                $pref = $patient->reminderPreference;
                if ($pref !== null && ! $pref->medicine_sms) {
                    continue;
                }

                $sendAt = CarbonImmutable::parse($now->toDateString().' '.$medTime->taking_time);
                $dedupeKey = "med:{$medTime->id}:{$now->format('Ymd')}";

                if ($this->reminders->findByDedupeKey($dedupeKey) !== null) {
                    continue;
                }

                $this->reminders->create([
                    'patient_id' => $patient->id,
                    'appointment_id' => $medTime->schedule->prescriptionItem->prescription->consultation->appointment_id,
                    'follow_up_id' => null,
                    'medication_time_id' => $medTime->id,
                    'kind' => ReminderKind::MEDICATION->value,
                    'send_at' => $sendAt,
                    'status' => ReminderStatus::PENDING->value,
                    'dedupe_key' => $dedupeKey,
                ]);
                $created++;
            }

            return $created;
        });
    }

    public function dispatchReminder(Reminder $reminder): Reminder
    {
        return DB::transaction(function () use ($reminder): Reminder {
            $reminder->loadMissing([
                'patient.reminderPreference',
                'appointment.doctor.user',
                'followUp',
                'medicationTime.schedule.prescriptionItem',
            ]);

            $pref = $reminder->patient->reminderPreference;
            $optedIn = $pref === null ? true : match ($reminder->kind) {
                ReminderKind::APPOINTMENT_VISIT => $pref->visit_sms,
                ReminderKind::FOLLOW_UP => $pref->followup_sms,
                ReminderKind::MEDICATION => $pref->medicine_sms,
            };

            if (! $optedIn) {
                $updated = $this->reminders->update($reminder, ['status' => ReminderStatus::SKIPPED->value]);

                $this->audit->record(
                    AuditEvent::REMINDER_DISPATCHED,
                    $updated,
                    ['status' => ReminderStatus::SKIPPED->value, 'reason' => 'Patient opted out'],
                    actor: auth()->user(),
                    channel: AuditLogName::DOMAIN,
                );

                return $updated->load(['patient', 'smsAttempts']);
            }

            $recipient = $reminder->patient->phone;
            $message = $this->smsGateway->buildMessage($reminder);
            $result = $this->smsGateway->send($reminder, $recipient, $message);

            $attemptStatus = $result['success'] ? SmsAttemptStatus::SENT : SmsAttemptStatus::FAILED;

            $attempt = $this->attempts->create([
                'reminder_id' => $reminder->id,
                'recipient' => $recipient,
                'provider_reference' => $result['provider_reference'],
                'status' => $attemptStatus->value,
                'attempted_at' => now(),
                'error_message' => $result['error_message'],
            ]);

            $reminderStatus = $result['success'] ? ReminderStatus::SENT : ReminderStatus::FAILED;
            $updated = $this->reminders->update($reminder, ['status' => $reminderStatus->value]);

            $this->audit->record(
                AuditEvent::REMINDER_DISPATCHED,
                $updated,
                [
                    'status' => $reminderStatus->value,
                    'attempt_id' => $attempt->id,
                    'provider_reference' => $result['provider_reference'],
                ],
                actor: auth()->user(),
                channel: AuditLogName::DOMAIN,
            );

            return $updated->load(['patient', 'smsAttempts']);
        });
    }

    /**
     * @return array{processed: int, sent: int, skipped: int, failed: int}
     */
    public function dispatchDue(int $limit = 100): array
    {
        $dueReminders = $this->reminders->duePending(now(), $limit);

        $stats = [
            'processed' => 0,
            'sent' => 0,
            'skipped' => 0,
            'failed' => 0,
        ];

        foreach ($dueReminders as $reminder) {
            $result = $this->dispatchReminder($reminder);
            $stats['processed']++;

            if ($result->status === ReminderStatus::SENT) {
                $stats['sent']++;
            } elseif ($result->status === ReminderStatus::SKIPPED) {
                $stats['skipped']++;
            } elseif ($result->status === ReminderStatus::FAILED) {
                $stats['failed']++;
            }
        }

        return $stats;
    }
}
