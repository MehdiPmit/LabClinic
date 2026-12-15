<?php

namespace App\Models;

use Database\Factories\PrescriptionItemFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $prescription_id
 * @property int|null $medicine_id
 * @property string $medicine_name
 * @property string $dose
 * @property string $frequency
 * @property string $duration
 * @property string|null $instructions
 * @property string|null $information_url
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Prescription $prescription
 * @property-read Medicine|null $medicine
 */
#[Fillable([
    'prescription_id',
    'medicine_id',
    'medicine_name',
    'dose',
    'frequency',
    'duration',
    'instructions',
    'information_url',
])]
class PrescriptionItem extends Model
{
    /** @use HasFactory<PrescriptionItemFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Prescription, $this>
     */
    public function prescription(): BelongsTo
    {
        return $this->belongsTo(Prescription::class, 'prescription_id');
    }

    /**
     * @return BelongsTo<Medicine, $this>
     */
    public function medicine(): BelongsTo
    {
        return $this->belongsTo(Medicine::class, 'medicine_id');
    }

    /**
     * @return HasMany<MedicationSchedule, $this>
     */
    public function medicationSchedules(): HasMany
    {
        return $this->hasMany(MedicationSchedule::class, 'prescription_item_id');
    }
}
