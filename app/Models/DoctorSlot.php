<?php

namespace App\Models;

use App\Enums\AuditLogName;
use App\Enums\DoctorSlotStatus;
use Database\Factories\DoctorSlotFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

/**
 * @property int $id
 * @property int $doctor_id
 * @property Carbon $starts_at
 * @property Carbon $ends_at
 * @property DoctorSlotStatus $status
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Doctor $doctor
 */
#[Fillable([
    'doctor_id',
    'starts_at',
    'ends_at',
    'status',
])]
class DoctorSlot extends Model
{
    /** @use HasFactory<DoctorSlotFactory> */
    use HasFactory;

    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName(AuditLogName::DOMAIN)
            ->logOnly(['doctor_id', 'starts_at', 'ends_at', 'status'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges()
            ->setDescriptionForEvent(fn (string $event): string => "Doctor slot {$event}");
    }

    /**
     * @return BelongsTo<Doctor, $this>
     */
    public function doctor(): BelongsTo
    {
        return $this->belongsTo(Doctor::class, 'doctor_id');
    }

    /**
     * @return HasOne<Appointment, $this>
     */
    public function activeAppointment(): HasOne
    {
        return $this->hasOne(Appointment::class, 'active_slot_id');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'status' => DoctorSlotStatus::class,
        ];
    }
}
