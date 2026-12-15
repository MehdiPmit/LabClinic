<?php

namespace App\Policies;

use App\Models\FollowUp;
use App\Models\User;

class FollowUpPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('follow-up.view.all');
    }

    public function view(User $user, FollowUp $followUp): bool
    {
        return $user->hasPermissionTo('follow-up.view.all')
            || ($user->hasPermissionTo('follow-up.view')
                && $followUp->consultation->appointment->patient->user_id === $user->id);
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('follow-up.create');
    }

    public function update(User $user, FollowUp $followUp): bool
    {
        return $user->hasPermissionTo('follow-up.update');
    }

    public function delete(User $user, FollowUp $followUp): bool
    {
        return $user->hasPermissionTo('follow-up.delete');
    }
}
