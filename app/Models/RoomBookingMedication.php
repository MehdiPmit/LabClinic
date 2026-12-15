<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $room_booking_id
 * @property int|null $medicine_id
 * @property string $medicine_name
 * @property string|null $dose
 * @property string|null $frequency
 * @property string $quantity
 * @property string $unit_price
 * @property string|null $instructions
 * @property int $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read RoomBooking $roomBooking
 * @property-read Medicine|null $medicine
 * @property-read User $creator
 */
#[Fillable([
    'room_booking_id',
    'medicine_id',
    'medicine_name',
    'dose',
    'frequency',
    'quantity',
    'unit_price',
    'instructions',
    'created_by',
])]
class RoomBookingMedication extends Model
{
    /**
     * @return BelongsTo<RoomBooking, $this>
     */
    public function roomBooking(): BelongsTo
    {
        return $this->belongsTo(RoomBooking::class, 'room_booking_id');
    }

    /**
     * @return BelongsTo<Medicine, $this>
     */
    public function medicine(): BelongsTo
    {
        return $this->belongsTo(Medicine::class, 'medicine_id');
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
            'quantity' => 'decimal:2',
            'unit_price' => 'decimal:2',
        ];
    }
}
