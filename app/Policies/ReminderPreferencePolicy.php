<?php

namespace App\Policies;

use App\Models\ReminderPreference;
use App\Models\User;

class ReminderPreferencePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('reminder-preference.view.all');
    }

    public function view(User $user, ReminderPreference $reminderPreference): bool
    {
        return $user->hasPermissionTo('reminder-preference.view.all')
            || ($user->hasPermissionTo('reminder-preference.view')
                && $reminderPreference->patient->user_id === $user->id);
    }

    public function update(User $user, ReminderPreference $reminderPreference): bool
    {
        return $user->hasPermissionTo('reminder-preference.update')
            || $user->hasPermissionTo('reminder-preference.view.all');
    }

    public function upsert(User $user): bool
    {
        return $user->hasPermissionTo('reminder-preference.update');
    }
}
