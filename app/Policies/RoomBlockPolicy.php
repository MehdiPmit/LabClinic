<?php

namespace App\Policies;

use App\Models\RoomBlock;
use App\Models\User;

class RoomBlockPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('room.view');
    }

    public function view(User $user, RoomBlock $roomBlock): bool
    {
        return $user->hasPermissionTo('room.view');
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('room.create');
    }

    public function update(User $user, RoomBlock $roomBlock): bool
    {
        return $user->hasPermissionTo('room.update');
    }

    public function delete(User $user, RoomBlock $roomBlock): bool
    {
        return $user->hasPermissionTo('room.delete');
    }
}
