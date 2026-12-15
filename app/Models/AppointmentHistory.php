<?php

namespace App\Models;

use App\Enums\AppointmentStatus;
use Database\Factories\AppointmentHistoryFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $appointment_id
 * @property int|null $old_slot_id
 * @property int|null $new_slot_id
 * @property AppointmentStatus $status
 * @property string|null $reason
 * @property int $changed_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Appointment $appointment
 * @property-read DoctorSlot|null $oldSlot
 * @property-read DoctorSlot|null $newSlot
 * @property-read User $changer
 */
#[Table('appointment_history')]
#[Fillable([
    'appointment_id',
    'old_slot_id',
    'new_slot_id',
    'status',
    'reason',
    'changed_by',
])]
class AppointmentHistory extends Model
{
    /** @use HasFactory<AppointmentHistoryFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Appointment, $this>
     */
    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class, 'appointment_id');
    }

    /**
     * @return BelongsTo<DoctorSlot, $this>
     */
    public function oldSlot(): BelongsTo
    {
        return $this->belongsTo(DoctorSlot::class, 'old_slot_id');
    }

    /**
     * @return BelongsTo<DoctorSlot, $this>
     */
    public function newSlot(): BelongsTo
    {
        return $this->belongsTo(DoctorSlot::class, 'new_slot_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function changer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => AppointmentStatus::class,
        ];
    }
}
