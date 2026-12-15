<?php

namespace App\Policies;

use App\Models\PatientMatchReview;
use App\Models\User;

class PatientMatchReviewPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('patient-match-review.view');
    }

    public function view(User $user, PatientMatchReview $patientMatchReview): bool
    {
        return $user->hasPermissionTo('patient-match-review.view');
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('patient-match-review.create');
    }

    public function update(User $user, PatientMatchReview $patientMatchReview): bool
    {
        return $user->hasPermissionTo('patient-match-review.update');
    }

    public function delete(User $user, PatientMatchReview $patientMatchReview): bool
    {
        return $user->hasPermissionTo('patient-match-review.delete');
    }
}
