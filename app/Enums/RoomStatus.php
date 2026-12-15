<?php

namespace App\Enums;

enum RoomStatus: string
{
    case AVAILABLE = 'available';
    case OCCUPIED = 'occupied';
    case MAINTENANCE = 'maintenance';

    public function label(): string
    {
        return match ($this) {
            self::AVAILABLE => __('Available'),
            self::OCCUPIED => __('Occupied'),
            self::MAINTENANCE => __('Maintenance'),
        };
    }
}
