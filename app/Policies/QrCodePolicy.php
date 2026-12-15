<?php

namespace App\Policies;

use App\Models\QrCode;
use App\Models\User;

class QrCodePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('qr-code.view.all');
    }

    public function view(User $user, QrCode $qrCode): bool
    {
        return $user->hasPermissionTo('qr-code.view.all')
            || ($user->hasPermissionTo('qr-code.view')
                && ($qrCode->patient?->user_id === $user->id
                    || $qrCode->prescription?->consultation?->appointment?->patient?->user_id === $user->id));
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('qr-code.create');
    }

    public function update(User $user, QrCode $qrCode): bool
    {
        return $user->hasPermissionTo('qr-code.update');
    }

    public function delete(User $user, QrCode $qrCode): bool
    {
        return $user->hasPermissionTo('qr-code.delete');
    }
}
