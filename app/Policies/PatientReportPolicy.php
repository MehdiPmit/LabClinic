<?php

namespace App\Policies;

use App\Models\PatientReport;
use App\Models\User;

class PatientReportPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('patient-report.view.all')
            || $user->hasPermissionTo('patient-report.view');
    }

    public function view(User $user, PatientReport $patientReport): bool
    {
        return $user->hasPermissionTo('patient-report.view.all')
            || ($user->hasPermissionTo('patient-report.view')
                && ($patientReport->uploaded_by === $user->id
                    || $patientReport->patient->user_id === $user->id));
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('patient-report.create');
    }

    public function update(User $user, PatientReport $patientReport): bool
    {
        return $user->hasPermissionTo('patient-report.update');
    }

    public function delete(User $user, PatientReport $patientReport): bool
    {
        return $user->hasPermissionTo('patient-report.delete');
    }
}
