<?php

namespace App\Enums;

enum RoomBookingStatus: string
{
    case RESERVED = 'reserved';
    case CHECKED_IN = 'checked_in';
    case CHECKED_OUT = 'checked_out';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::RESERVED => __('Reserved'),
            self::CHECKED_IN => __('Checked in'),
            self::CHECKED_OUT => __('Checked out'),
            self::CANCELLED => __('Cancelled'),
        };
    }

    public function isActive(): bool
    {
        return match ($this) {
            self::RESERVED, self::CHECKED_IN => true,
            default => false,
        };
    }
}
