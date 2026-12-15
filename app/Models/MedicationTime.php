<?php

namespace App\Models;

use Database\Factories\MedicationTimeFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $medication_schedule_id
 * @property string $taking_time
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read MedicationSchedule $schedule
 */
#[Fillable([
    'medication_schedule_id',
    'taking_time',
])]
class MedicationTime extends Model
{
    /** @use HasFactory<MedicationTimeFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<MedicationSchedule, $this>
     */
    public function schedule(): BelongsTo
    {
        return $this->belongsTo(MedicationSchedule::class, 'medication_schedule_id');
    }

    /**
     * @return HasMany<Reminder, $this>
     */
    public function reminders(): HasMany
    {
        return $this->hasMany(Reminder::class, 'medication_time_id');
    }
}
