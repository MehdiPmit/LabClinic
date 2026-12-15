<?php

namespace App\Enums;

enum DoctorSlotStatus: string
{
    case AVAILABLE = 'available';
    case BOOKED = 'booked';
    case BLOCKED = 'blocked';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::AVAILABLE => __('Available'),
            self::BOOKED => __('Booked'),
            self::BLOCKED => __('Blocked'),
            self::CANCELLED => __('Cancelled'),
        };
    }
}
