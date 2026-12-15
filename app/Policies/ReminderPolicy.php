<?php

namespace App\Policies;

use App\Models\Reminder;
use App\Models\User;

class ReminderPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('reminder.view.all');
    }

    public function view(User $user, Reminder $reminder): bool
    {
        return $user->hasPermissionTo('reminder.view.all')
            || ($user->hasPermissionTo('reminder.view')
                && $reminder->patient->user_id === $user->id);
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('reminder.create');
    }

    public function update(User $user, Reminder $reminder): bool
    {
        return $user->hasPermissionTo('reminder.update');
    }

    public function delete(User $user, Reminder $reminder): bool
    {
        return $user->hasPermissionTo('reminder.delete');
    }

    public function dispatch(User $user): bool
    {
        return $user->hasPermissionTo('reminder.dispatch');
    }
}
