<?php

namespace App\Policies;

use App\Models\PatientAssistantConversation;
use App\Models\User;

class PatientAssistantConversationPolicy
{
    public function chat(User $user): bool
    {
        return true;
    }

    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('patient-assistant.view.all');
    }

    public function view(User $user, PatientAssistantConversation $conversation): bool
    {
        return $user->hasPermissionTo('patient-assistant.view.all')
            || $conversation->user_id === $user->id;
    }
}
