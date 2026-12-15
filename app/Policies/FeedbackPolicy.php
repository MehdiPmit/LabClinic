<?php

namespace App\Policies;

use App\Models\Feedback;
use App\Models\User;

class FeedbackPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('feedback.view.all')
            || $user->hasPermissionTo('feedback.view');
    }

    public function view(User $user, Feedback $feedback): bool
    {
        return $user->hasPermissionTo('feedback.view.all')
            || ($user->hasPermissionTo('feedback.view')
                && $feedback->patient->user_id === $user->id);
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('feedback.create');
    }

    public function update(User $user, Feedback $feedback): bool
    {
        return $user->hasPermissionTo('feedback.update');
    }

    public function delete(User $user, Feedback $feedback): bool
    {
        return $user->hasPermissionTo('feedback.delete');
    }
}
