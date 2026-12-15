<?php

namespace App\Models;

use App\Enums\SmsAttemptStatus;
use Database\Factories\SmsAttemptFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $reminder_id
 * @property string $recipient
 * @property string|null $provider_reference
 * @property SmsAttemptStatus $status
 * @property Carbon $attempted_at
 * @property string|null $error_message
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Reminder $reminder
 */
#[Fillable([
    'reminder_id',
    'recipient',
    'provider_reference',
    'status',
    'attempted_at',
    'error_message',
])]
class SmsAttempt extends Model
{
    /** @use HasFactory<SmsAttemptFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Reminder, $this>
     */
    public function reminder(): BelongsTo
    {
        return $this->belongsTo(Reminder::class, 'reminder_id');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => SmsAttemptStatus::class,
            'attempted_at' => 'datetime',
        ];
    }
}
