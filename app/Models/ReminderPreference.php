<?php

namespace App\Models;

use App\Enums\AuditLogName;
use Database\Factories\ReminderPreferenceFactory;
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
 * @property bool $medicine_sms
 * @property bool $visit_sms
 * @property bool $followup_sms
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Patient $patient
 */
#[Fillable([
    'patient_id',
    'medicine_sms',
    'visit_sms',
    'followup_sms',
])]
class ReminderPreference extends Model
{
    /** @use HasFactory<ReminderPreferenceFactory> */
    use HasFactory;

    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName(AuditLogName::DOMAIN)
            ->logOnly(['patient_id', 'medicine_sms', 'visit_sms', 'followup_sms'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges()
            ->setDescriptionForEvent(fn (string $event): string => "Reminder preference {$event}");
    }

    /**
     * @return BelongsTo<Patient, $this>
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'patient_id');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'medicine_sms' => 'boolean',
            'visit_sms' => 'boolean',
            'followup_sms' => 'boolean',
        ];
    }
}
