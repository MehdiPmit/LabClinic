<?php

namespace App\Policies;

use App\Models\Complaint;
use App\Models\User;

class ComplaintPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('complaint.view.all')
            || $user->hasPermissionTo('complaint.view');
    }

    public function view(User $user, Complaint $complaint): bool
    {
        return $user->hasPermissionTo('complaint.view.all')
            || ($user->hasPermissionTo('complaint.view')
                && ($complaint->appointment->patient->user_id === $user->id
                    || $complaint->appointment->doctor->user_id === $user->id));
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('complaint.create');
    }

    public function update(User $user, Complaint $complaint): bool
    {
        return $user->hasPermissionTo('complaint.update');
    }

    public function delete(User $user, Complaint $complaint): bool
    {
        return $user->hasPermissionTo('complaint.delete');
    }
}
