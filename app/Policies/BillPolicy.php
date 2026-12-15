<?php

namespace App\Policies;

use App\Models\Bill;
use App\Models\User;

class BillPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('bill.view.all')
            || $user->hasPermissionTo('bill.view');
    }

    public function view(User $user, Bill $bill): bool
    {
        return $user->hasPermissionTo('bill.view.all')
            || ($user->hasPermissionTo('bill.view')
                && ($bill->created_by === $user->id || $bill->patient->user_id === $user->id));
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('bill.create');
    }

    public function update(User $user, Bill $bill): bool
    {
        return $user->hasPermissionTo('bill.update');
    }

    public function delete(User $user, Bill $bill): bool
    {
        return $user->hasPermissionTo('bill.delete');
    }
}
