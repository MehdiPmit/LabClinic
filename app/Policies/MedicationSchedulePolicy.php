<?php

namespace App\Policies;

use App\Models\MedicationSchedule;
use App\Models\User;

class MedicationSchedulePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('medication-schedule.view.all');
    }

    public function view(User $user, MedicationSchedule $medicationSchedule): bool
    {
        return $user->hasPermissionTo('medication-schedule.view.all')
            || ($user->hasPermissionTo('medication-schedule.view')
                && ($medicationSchedule->created_by === $user->id
                    || $medicationSchedule->prescriptionItem->prescription->consultation->appointment->patient->user_id === $user->id
                    || $medicationSchedule->prescriptionItem->prescription->consultation->appointment->doctor->user_id === $user->id));
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('medication-schedule.create');
    }

    public function update(User $user, MedicationSchedule $medicationSchedule): bool
    {
        return $user->hasPermissionTo('medication-schedule.update');
    }

    public function delete(User $user, MedicationSchedule $medicationSchedule): bool
    {
        return $user->hasPermissionTo('medication-schedule.delete');
    }
}
