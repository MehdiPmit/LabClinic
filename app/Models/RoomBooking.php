<?php

namespace App\Models;

use App\Enums\AuditLogName;
use App\Enums\RoomBookingStatus;
use Database\Factories\RoomBookingFactory;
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
 * @property int $room_id
 * @property int|null $bed_id
 * @property int|null $doctor_id
 * @property Carbon $starts_at
 * @property Carbon $ends_at
 * @property string $daily_charge
 * @property RoomBookingStatus $status
 * @property Carbon|null $checked_in_at
 * @property Carbon|null $checked_out_at
 * @property int $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Patient $patient
 * @property-read Room $room
 * @property-read Bed|null $bed
 * @property-read Doctor|null $doctor
 * @property-read User $creator
 */
#[Fillable([
    'patient_id',
    'room_id',
    'bed_id',
    'doctor_id',
    'starts_at',
    'ends_at',
    'daily_charge',
    'status',
    'checked_in_at',
    'checked_out_at',
    'created_by',
])]
class RoomBooking extends Model
{
    /** @use HasFactory<RoomBookingFactory> */
    use HasFactory;

    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName(AuditLogName::DOMAIN)
            ->logOnly([
                'patient_id',
                'room_id',
                'bed_id',
                'starts_at',
                'ends_at',
                'daily_charge',
                'status',
                'checked_in_at',
                'checked_out_at',
            ])
            ->logOnlyDirty()
            ->dontLogEmptyChanges()
            ->setDescriptionForEvent(fn (string $event): string => "Room booking {$event}");
    }

    /**
     * @return BelongsTo<Patient, $this>
     */
    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class, 'patient_id');
    }

    /**
     * @return BelongsTo<Room, $this>
     */
    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class, 'room_id');
    }

    /**
     * @return BelongsTo<Bed, $this>
     */
    public function bed(): BelongsTo
    {
        return $this->belongsTo(Bed::class, 'bed_id');
    }

    /**
     * @return BelongsTo<Doctor, $this>
     */
    public function doctor(): BelongsTo
    {
        return $this->belongsTo(Doctor::class, 'doctor_id');
    }

    /**
     * @return HasMany<RoomBookingMedication, $this>
     */
    public function medications(): HasMany
    {
        return $this->hasMany(RoomBookingMedication::class, 'room_booking_id');
    }

    /**
     * @return HasMany<RoomBookingServiceItem, $this>
     */
    public function services(): HasMany
    {
        return $this->hasMany(RoomBookingServiceItem::class, 'room_booking_id');
    }

    /**
     * @return HasMany<PatientReport, $this>
     */
    public function reports(): HasMany
    {
        return $this->hasMany(PatientReport::class, 'room_booking_id');
    }

    /**
     * @return HasMany<BillItem, $this>
     */
    public function billItems(): HasMany
    {
        return $this->hasMany(BillItem::class, 'room_booking_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'daily_charge' => 'decimal:2',
            'status' => RoomBookingStatus::class,
            'checked_in_at' => 'datetime',
            'checked_out_at' => 'datetime',
        ];
    }
}
