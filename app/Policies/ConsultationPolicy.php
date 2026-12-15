<?php

namespace App\Policies;

use App\Models\Consultation;
use App\Models\User;

class ConsultationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('consultation.view.all')
            || $user->hasPermissionTo('consultation.view');
    }

    public function view(User $user, Consultation $consultation): bool
    {
        return $user->hasPermissionTo('consultation.view.all')
            || ($user->hasPermissionTo('consultation.view')
                && ($consultation->appointment->patient->user_id === $user->id
                    || $consultation->appointment->doctor->user_id === $user->id));
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('consultation.create');
    }

    public function update(User $user, Consultation $consultation): bool
    {
        return $user->hasPermissionTo('consultation.update');
    }

    public function delete(User $user, Consultation $consultation): bool
    {
        return $user->hasPermissionTo('consultation.delete');
    }
}
