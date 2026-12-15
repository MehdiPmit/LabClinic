<?php

namespace App\Models;

use App\Enums\AuditLogName;
use App\Enums\MedicationScheduleStatus;
use Database\Factories\MedicationScheduleFactory;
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
 * @property int $prescription_item_id
 * @property Carbon $start_date
 * @property Carbon $end_date
 * @property MedicationScheduleStatus $status
 * @property int $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read PrescriptionItem $prescriptionItem
 * @property-read User $creator
 */
#[Fillable([
    'prescription_item_id',
    'start_date',
    'end_date',
    'status',
    'created_by',
])]
class MedicationSchedule extends Model
{
    /** @use HasFactory<MedicationScheduleFactory> */
    use HasFactory;

    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName(AuditLogName::DOMAIN)
            ->logOnly(['prescription_item_id', 'start_date', 'end_date', 'status'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges()
            ->setDescriptionForEvent(fn (string $event): string => "Medication schedule {$event}");
    }

    /**
     * @return BelongsTo<PrescriptionItem, $this>
     */
    public function prescriptionItem(): BelongsTo
    {
        return $this->belongsTo(PrescriptionItem::class, 'prescription_item_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return HasMany<MedicationTime, $this>
     */
    public function times(): HasMany
    {
        return $this->hasMany(MedicationTime::class, 'medication_schedule_id')->orderBy('taking_time');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'status' => MedicationScheduleStatus::class,
        ];
    }
}
