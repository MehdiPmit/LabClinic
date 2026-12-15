<?php

namespace App\Policies;

use App\Models\DoctorLeave;
use App\Models\User;

class DoctorLeavePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('doctor.view') || $user->hasPermissionTo('doctor.manage-schedule');
    }

    public function view(User $user, DoctorLeave $doctorLeave): bool
    {
        return $user->hasPermissionTo('doctor.view') || $user->hasPermissionTo('doctor.manage-schedule');
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('doctor.manage-schedule');
    }

    public function update(User $user, DoctorLeave $doctorLeave): bool
    {
        return $user->hasPermissionTo('doctor.manage-schedule');
    }

    public function delete(User $user, DoctorLeave $doctorLeave): bool
    {
        return $user->hasPermissionTo('doctor.manage-schedule');
    }
}
