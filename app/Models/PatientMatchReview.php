<?php

namespace App\Models;

use App\Enums\AuditLogName;
use App\Enums\PatientMatchDecision;
use Database\Factories\PatientMatchReviewFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

/**
 * @property int $id
 * @property int $patient_id
 * @property int $candidate_id
 * @property PatientMatchDecision $decision
 * @property int $reviewed_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Patient $patient
 * @property-read Patient $candidate
 * @property-read User $reviewer
 */
#[Fillable([
    'patient_id',
    'candidate_id',
    'decision',
    'reviewed_by',
])]
class PatientMatchReview extends Model
{
    /** @use HasFactory<PatientMatchReviewFactory> */
    use HasFactory;

    use LogsActivity;

    /**
     * Configure the automatic audit trail for the model.
     */
    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName(AuditLogName::DOMAIN)
            ->logOnly(['patient_id', 'candidate_id', 'decision', 'reviewed_by'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges()
            ->setDescriptionForEvent(fn (string $event): string => "Patient match review {$event}");
    }

    /**
     * The primary patient record being reviewed.
     *
     * @return BelongsTo<Patient, $this>
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'patient_id');
    }

    /**
     * The candidate duplicate patient record.
     *
     * @return BelongsTo<Patient, $this>
     */
    public function candidate(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'candidate_id');
    }

    /**
     * The staff user who recorded this review decision.
     *
     * @return BelongsTo<User, $this>
     */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'decision' => PatientMatchDecision::class,
        ];
    }
}
