<?php

namespace App\Policies;

use App\Models\DoctorSchedule;
use App\Models\User;

class DoctorSchedulePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('doctor.view') || $user->hasPermissionTo('doctor.manage-schedule');
    }

    public function view(User $user, DoctorSchedule $doctorSchedule): bool
    {
        return $user->hasPermissionTo('doctor.view') || $user->hasPermissionTo('doctor.manage-schedule');
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('doctor.manage-schedule');
    }

    public function update(User $user, DoctorSchedule $doctorSchedule): bool
    {
        return $user->hasPermissionTo('doctor.manage-schedule');
    }

    public function delete(User $user, DoctorSchedule $doctorSchedule): bool
    {
        return $user->hasPermissionTo('doctor.manage-schedule');
    }
}
