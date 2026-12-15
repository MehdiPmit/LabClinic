<?php

namespace App\Policies;

use App\Models\SmsAttempt;
use App\Models\User;

class SmsAttemptPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('reminder.view.all');
    }

    public function view(User $user, SmsAttempt $smsAttempt): bool
    {
        return $user->hasPermissionTo('reminder.view.all')
            || ($user->hasPermissionTo('reminder.view')
                && $smsAttempt->reminder->patient->user_id === $user->id);
    }
}
