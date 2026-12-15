<?php

namespace App\Models;

use App\Enums\AuditLogName;
use Database\Factories\ClinicSettingFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

/**
 * @property int $id
 * @property string $clinic_name
 * @property string $address
 * @property string $phone
 * @property string $ambulance_phone
 * @property string|null $latitude
 * @property string|null $longitude
 * @property string|null $prescription_header
 * @property string|null $receipt_header
 * @property int $visit_reminder_minutes
 * @property int $followup_reminder_minutes
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'clinic_name',
    'address',
    'phone',
    'ambulance_phone',
    'latitude',
    'longitude',
    'prescription_header',
    'receipt_header',
    'visit_reminder_minutes',
    'followup_reminder_minutes',
])]
class ClinicSetting extends Model
{
    /** @use HasFactory<ClinicSettingFactory> */
    use HasFactory;

    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName(AuditLogName::SETTINGS)
            ->logOnly([
                'clinic_name',
                'address',
                'phone',
                'ambulance_phone',
                'latitude',
                'longitude',
                'prescription_header',
                'receipt_header',
                'visit_reminder_minutes',
                'followup_reminder_minutes',
            ])
            ->logOnlyDirty()
            ->dontLogEmptyChanges()
            ->setDescriptionForEvent(fn (string $event): string => "Clinic setting {$event}");
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
            'visit_reminder_minutes' => 'integer',
            'followup_reminder_minutes' => 'integer',
        ];
    }
}
