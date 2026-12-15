<?php

namespace App\Models;

use App\Enums\AuditLogName;
use App\Enums\BloodGroup;
use Database\Factories\PatientFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

/**
 * @property int $id
 * @property int|null $user_id
 * @property string $patient_no
 * @property string $name
 * @property string $phone
 * @property Carbon|null $birth_date
 * @property int|null $reported_age
 * @property string|null $address
 * @property BloodGroup|null $blood_group
 * @property string|null $health_notes
 * @property int $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User|null $user
 * @property-read User $creator
 */
#[Fillable([
    'user_id',
    'patient_no',
    'name',
    'phone',
    'birth_date',
    'reported_age',
    'address',
    'blood_group',
    'health_notes',
    'created_by',
])]
class Patient extends Model
{
    /** @use HasFactory<PatientFactory> */
    use HasFactory;

    use LogsActivity;

    /**
     * Configure the automatic audit trail for the model.
     */
    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName(AuditLogName::DOMAIN)
            ->logOnly([
                'user_id',
                'patient_no',
                'name',
                'phone',
                'birth_date',
                'reported_age',
                'address',
                'blood_group',
            ])
            ->logOnlyDirty()
            ->dontLogEmptyChanges()
            ->setDescriptionForEvent(fn (string $event): string => "Patient {$event}");
    }

    /**
     * The linked user account for patient self-service access, if any.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * The staff user who created this patient record.
     *
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Match reviews recorded for this patient.
     *
     * @return HasMany<PatientMatchReview, $this>
     */
    public function matchReviews(): HasMany
    {
        return $this->hasMany(PatientMatchReview::class, 'patient_id');
    }

    /**
     * Match reviews where this patient appeared as a candidate.
     *
     * @return HasMany<PatientMatchReview, $this>
     */
    public function candidateMatchReviews(): HasMany
    {
        return $this->hasMany(PatientMatchReview::class, 'candidate_id');
    }

    /**
     * @return HasMany<Appointment, $this>
     */
    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class, 'patient_id');
    }

    /**
     * @return HasMany<PatientReport, $this>
     */
    public function reports(): HasMany
    {
        return $this->hasMany(PatientReport::class, 'patient_id');
    }

    /**
     * @return HasMany<RoomBooking, $this>
     */
    public function roomBookings(): HasMany
    {
        return $this->hasMany(RoomBooking::class, 'patient_id');
    }

    /**
     * @return HasMany<Bill, $this>
     */
    public function bills(): HasMany
    {
        return $this->hasMany(Bill::class, 'patient_id');
    }

    /**
     * @return HasManyThrough<Payment, Bill, $this>
     */
    public function payments(): HasManyThrough
    {
        return $this->hasManyThrough(Payment::class, Bill::class, 'patient_id', 'bill_id');
    }

    /**
     * @return HasOne<ReminderPreference, $this>
     */
    public function reminderPreference(): HasOne
    {
        return $this->hasOne(ReminderPreference::class, 'patient_id');
    }

    /**
     * @return HasMany<Reminder, $this>
     */
    public function reminders(): HasMany
    {
        return $this->hasMany(Reminder::class, 'patient_id');
    }

    /**
     * @return HasMany<QrCode, $this>
     */
    public function qrCodes(): HasMany
    {
        return $this->hasMany(QrCode::class, 'patient_id');
    }

    /**
     * @return HasMany<Feedback, $this>
     */
    public function feedback(): HasMany
    {
        return $this->hasMany(Feedback::class, 'patient_id');
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
            'reported_age' => 'integer',
            'blood_group' => BloodGroup::class,
        ];
    }
}
