<?php

namespace App\Models;

use App\Enums\PatientAssistantMessageRole;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $conversation_id
 * @property PatientAssistantMessageRole $role
 * @property string $content
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['conversation_id', 'role', 'content'])]
class PatientAssistantMessage extends Model
{
    /**
     * @var list<string>
     */
    protected $touches = ['conversation'];

    /**
     * @return BelongsTo<PatientAssistantConversation, $this>
     */
    public function conversation(): BelongsTo
    {
        return $this->belongsTo(PatientAssistantConversation::class, 'conversation_id');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'role' => PatientAssistantMessageRole::class,
        ];
    }
}
