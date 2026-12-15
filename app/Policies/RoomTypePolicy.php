<?php

namespace App\Policies;

use App\Models\RoomType;
use App\Models\User;

class RoomTypePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('room.view');
    }

    public function view(User $user, RoomType $roomType): bool
    {
        return $user->hasPermissionTo('room.view');
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('room.create');
    }

    public function update(User $user, RoomType $roomType): bool
    {
        return $user->hasPermissionTo('room.update');
    }

    public function delete(User $user, RoomType $roomType): bool
    {
        return $user->hasPermissionTo('room.delete');
    }
}
