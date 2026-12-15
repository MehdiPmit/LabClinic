<?php

namespace App\Models;

use App\Enums\AuditLogName;
use App\Enums\ReminderKind;
use App\Enums\ReminderStatus;
use Database\Factories\ReminderFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

/**
 * @property int $id
 * @property int $patient_id
 * @property int|null $appointment_id
 * @property int|null $follow_up_id
 * @property int|null $medication_time_id
 * @property ReminderKind $kind
 * @property Carbon $send_at
 * @property ReminderStatus $status
 * @property string $dedupe_key
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Patient $patient
 * @property-read Appointment|null $appointment
 * @property-read FollowUp|null $followUp
 * @property-read MedicationTime|null $medicationTime
 */
#[Fillable([
    'patient_id',
    'appointment_id',
    'follow_up_id',
    'medication_time_id',
    'kind',
    'send_at',
    'status',
    'dedupe_key',
])]
class Reminder extends Model
{
    /** @use HasFactory<ReminderFactory> */
    use HasFactory;

    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName(AuditLogName::DOMAIN)
            ->logOnly(['patient_id', 'kind', 'send_at', 'status'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges()
            ->setDescriptionForEvent(fn (string $event): string => "Reminder {$event}");
    }

    /**
     * @return BelongsTo<Patient, $this>
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'patient_id');
    }

    /**
     * @return BelongsTo<Appointment, $this>
     */
    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class, 'appointment_id');
    }

    /**
     * @return BelongsTo<FollowUp, $this>
     */
    public function followUp(): BelongsTo
    {
        return $this->belongsTo(FollowUp::class, 'follow_up_id');
    }

    /**
     * @return BelongsTo<MedicationTime, $this>
     */
    public function medicationTime(): BelongsTo
    {
        return $this->belongsTo(MedicationTime::class, 'medication_time_id');
    }

    /**
     * @return HasMany<SmsAttempt, $this>
     */
    public function smsAttempts(): HasMany
    {
        return $this->hasMany(SmsAttempt::class, 'reminder_id')->latest('attempted_at');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'kind' => ReminderKind::class,
            'send_at' => 'datetime',
            'status' => ReminderStatus::class,
        ];
    }
}
