<?php

namespace App\Policies;

use App\Models\DoctorReview;
use App\Models\User;

class DoctorReviewPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('doctor-review.view.all')
            || $user->hasPermissionTo('doctor-review.view');
    }

    public function view(User $user, DoctorReview $doctorReview): bool
    {
        return $user->hasPermissionTo('doctor-review.view.all')
            || ($user->hasPermissionTo('doctor-review.view')
                && ($doctorReview->appointment->patient->user_id === $user->id
                    || $doctorReview->appointment->doctor->user_id === $user->id));
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('doctor-review.create');
    }

    public function update(User $user, DoctorReview $doctorReview): bool
    {
        return $user->hasPermissionTo('doctor-review.update');
    }

    public function delete(User $user, DoctorReview $doctorReview): bool
    {
        return $user->hasPermissionTo('doctor-review.delete');
    }
}
