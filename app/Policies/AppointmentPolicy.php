<?php

namespace App\Policies;

use App\Models\Appointment;
use App\Models\User;

class AppointmentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('appointment.view.all')
            || $user->hasPermissionTo('appointment.view');
    }

    public function view(User $user, Appointment $appointment): bool
    {
        return $user->hasPermissionTo('appointment.view.all')
            || ($user->hasPermissionTo('appointment.view')
                && ($appointment->created_by === $user->id
                    || $appointment->patient->user_id === $user->id
                    || $appointment->doctor->user_id === $user->id));
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('appointment.create');
    }

    public function update(User $user, Appointment $appointment): bool
    {
        return $user->hasPermissionTo('appointment.update');
    }

    public function delete(User $user, Appointment $appointment): bool
    {
        return $user->hasPermissionTo('appointment.delete');
    }
}
