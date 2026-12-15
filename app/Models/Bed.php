<?php

namespace App\Models;

use App\Enums\AuditLogName;
use App\Enums\BedStatus;
use Database\Factories\BedFactory;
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
 * @property int $room_id
 * @property string $bed_no
 * @property string $daily_charge
 * @property BedStatus $status
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Room $room
 */
#[Fillable(['room_id', 'bed_no', 'daily_charge', 'status'])]
class Bed extends Model
{
    /** @use HasFactory<BedFactory> */
    use HasFactory;

    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName(AuditLogName::DOMAIN)
            ->logOnly(['room_id', 'bed_no', 'daily_charge', 'status'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges()
            ->setDescriptionForEvent(fn (string $event): string => "Bed {$event}");
    }

    /**
     * @return BelongsTo<Room, $this>
     */
    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class, 'room_id');
    }

    /**
     * @return HasMany<RoomBooking, $this>
     */
    public function bookings(): HasMany
    {
        return $this->hasMany(RoomBooking::class, 'bed_id');
    }

    /**
     * @return HasMany<RoomBlock, $this>
     */
    public function blocks(): HasMany
    {
        return $this->hasMany(RoomBlock::class, 'bed_id');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'daily_charge' => 'decimal:2',
            'status' => BedStatus::class,
        ];
    }
}
