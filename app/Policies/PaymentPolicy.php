<?php

namespace App\Policies;

use App\Models\Payment;
use App\Models\User;

class PaymentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('payment.view.all');
    }

    public function view(User $user, Payment $payment): bool
    {
        return $user->hasPermissionTo('payment.view.all')
            || ($user->hasPermissionTo('payment.view')
                && ($payment->received_by === $user->id || $payment->bill->patient->user_id === $user->id));
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('payment.create');
    }

    public function delete(User $user, Payment $payment): bool
    {
        return $user->hasPermissionTo('payment.delete');
    }
}
