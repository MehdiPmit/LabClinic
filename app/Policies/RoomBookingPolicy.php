<?php

namespace App\Policies;

use App\Models\RoomBooking;
use App\Models\User;

class RoomBookingPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('room-booking.view.all');
    }

    public function view(User $user, RoomBooking $roomBooking): bool
    {
        return $user->hasPermissionTo('room-booking.view.all')
            || ($user->hasPermissionTo('room-booking.view')
                && ($roomBooking->created_by === $user->id || $roomBooking->patient->user_id === $user->id));
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo('room-booking.create');
    }

    public function update(User $user, RoomBooking $roomBooking): bool
    {
        return $user->hasPermissionTo('room-booking.update');
    }

    public function delete(User $user, RoomBooking $roomBooking): bool
    {
        return $user->hasPermissionTo('room-booking.delete');
    }
}
