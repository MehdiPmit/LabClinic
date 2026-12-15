<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $room_booking_id
 * @property int|null $service_id
 * @property string $service_name
 * @property string $quantity
 * @property string $unit_price
 * @property string|null $notes
 * @property int $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read RoomBooking $roomBooking
 * @property-read Service|null $service
 * @property-read User $creator
 */
#[Fillable([
    'room_booking_id',
    'service_id',
    'service_name',
    'quantity',
    'unit_price',
    'notes',
    'created_by',
])]
class RoomBookingServiceItem extends Model
{
    protected $table = 'room_booking_services';

    /**
     * @return BelongsTo<RoomBooking, $this>
     */
    public function roomBooking(): BelongsTo
    {
        return $this->belongsTo(RoomBooking::class, 'room_booking_id');
    }

    /**
     * @return BelongsTo<Service, $this>
     */
    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class, 'service_id');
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
