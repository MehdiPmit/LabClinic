<?php

namespace App\Policies;

use App\Models\Patient;
use App\Models\User;

class PatientPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('patient.view.all');
    }

    public function view(User $user, Patient $patient): bool
    {
        return $user->hasPermissionTo('patient.view.all')
            || ($user->hasPermissionTo('patient.view')
                && ($patient->user_id === $user->id || $patient->created_by === $user->id));
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('patient.create');
    }

    public function update(User $user, Patient $patient): bool
    {
        return $user->hasPermissionTo('patient.update');
    }

    public function delete(User $user, Patient $patient): bool
    {
        return $user->hasPermissionTo('patient.delete');
    }
}
