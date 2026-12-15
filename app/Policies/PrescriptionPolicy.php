<?php

namespace App\Policies;

use App\Models\Prescription;
use App\Models\User;

class PrescriptionPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('prescription.view.all')
            || $user->hasPermissionTo('prescription.view');
    }

    public function view(User $user, Prescription $prescription): bool
    {
        return $user->hasPermissionTo('prescription.view.all')
            || ($user->hasPermissionTo('prescription.view')
                && ($prescription->consultation->appointment->patient->user_id === $user->id
                    || $prescription->consultation->appointment->doctor->user_id === $user->id));
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('prescription.create');
    }

    public function update(User $user, Prescription $prescription): bool
    {
        return $user->hasPermissionTo('prescription.update');
    }

    public function delete(User $user, Prescription $prescription): bool
    {
        return $user->hasPermissionTo('prescription.delete');
    }
}
