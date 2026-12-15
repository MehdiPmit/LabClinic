<?php

namespace App\Models;

use Database\Factories\PatientAssistantConversationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable(['user_id'])]
class PatientAssistantConversation extends Model
{
    /** @use HasFactory<PatientAssistantConversationFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return HasMany<PatientAssistantMessage, $this>
     */
    public function messages(): HasMany
    {
        return $this->hasMany(PatientAssistantMessage::class, 'conversation_id');
    }

    /**
     * @return HasOne<PatientAssistantMessage, $this>
     */
    public function latestMessage(): HasOne
    {
        return $this->hasOne(PatientAssistantMessage::class, 'conversation_id')->latestOfMany('id');
    }
}
