<?php

namespace App\Models;

use App\Enums\AppointmentStatus;
use App\Enums\AuditLogName;
use Database\Factories\AppointmentFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

/**
 * @property int $id
 * @property int $patient_id
 * @property int $doctor_id
 * @property int|null $slot_id
 * @property int|null $active_slot_id
 * @property AppointmentStatus $status
 * @property Carbon $requested_at
 * @property string|null $booked_fee
 * @property Carbon|null $checked_in_at
 * @property int|null $queue_no
 * @property int $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Patient $patient
 * @property-read Doctor $doctor
 * @property-read DoctorSlot|null $slot
 * @property-read DoctorSlot|null $activeSlot
 * @property-read User $creator
 */
#[Fillable([
    'patient_id',
    'doctor_id',
    'slot_id',
    'active_slot_id',
    'status',
    'requested_at',
    'booked_fee',
    'checked_in_at',
    'queue_no',
    'created_by',
])]
class Appointment extends Model
{
    /** @use HasFactory<AppointmentFactory> */
    use HasFactory;

    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName(AuditLogName::DOMAIN)
            ->logOnly([
                'patient_id',
                'doctor_id',
                'slot_id',
                'active_slot_id',
                'status',
                'requested_at',
                'booked_fee',
                'checked_in_at',
                'queue_no',
            ])
            ->logOnlyDirty()
            ->dontLogEmptyChanges()
            ->setDescriptionForEvent(fn (string $event): string => "Appointment {$event}");
    }

    /**
     * @return BelongsTo<Patient, $this>
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'patient_id');
    }

    /**
     * @return BelongsTo<Doctor, $this>
     */
    public function doctor(): BelongsTo
    {
        return $this->belongsTo(Doctor::class, 'doctor_id');
    }

    /**
     * @return BelongsTo<DoctorSlot, $this>
     */
    public function slot(): BelongsTo
    {
        return $this->belongsTo(DoctorSlot::class, 'slot_id');
    }

    /**
     * @return BelongsTo<DoctorSlot, $this>
     */
    public function activeSlot(): BelongsTo
    {
        return $this->belongsTo(DoctorSlot::class, 'active_slot_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return HasMany<AppointmentHistory, $this>
     */
    public function history(): HasMany
    {
        return $this->hasMany(AppointmentHistory::class, 'appointment_id')->latest('id');
    }

    /**
     * @return HasOne<Consultation, $this>
     */
    public function consultation(): HasOne
    {
        return $this->hasOne(Consultation::class, 'appointment_id');
    }

    /**
     * @return HasMany<Reminder, $this>
     */
    public function reminders(): HasMany
    {
        return $this->hasMany(Reminder::class, 'appointment_id');
    }

    /**
     * @return HasMany<DoctorReview, $this>
     */
    public function doctorReviews(): HasMany
    {
        return $this->hasMany(DoctorReview::class, 'appointment_id');
    }

    /**
     * @return HasMany<Complaint, $this>
     */
    public function complaints(): HasMany
    {
        return $this->hasMany(Complaint::class, 'appointment_id');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => AppointmentStatus::class,
            'requested_at' => 'datetime',
            'booked_fee' => 'decimal:2',
            'checked_in_at' => 'datetime',
            'queue_no' => 'integer',
        ];
    }
}
