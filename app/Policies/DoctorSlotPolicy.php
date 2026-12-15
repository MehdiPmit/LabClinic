<?php

namespace App\Policies;

use App\Models\DoctorSlot;
use App\Models\User;

class DoctorSlotPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('doctor.view') || $user->hasPermissionTo('doctor.manage-schedule');
    }

    public function view(User $user, DoctorSlot $doctorSlot): bool
    {
        return $user->hasPermissionTo('doctor.view') || $user->hasPermissionTo('doctor.manage-schedule');
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('doctor.manage-schedule');
    }

    public function update(User $user, DoctorSlot $doctorSlot): bool
    {
        return $user->hasPermissionTo('doctor.manage-schedule');
    }

    public function delete(User $user, DoctorSlot $doctorSlot): bool
    {
        return $user->hasPermissionTo('doctor.manage-schedule');
    }
}
