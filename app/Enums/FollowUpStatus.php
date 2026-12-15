<?php

namespace App\Enums;

enum FollowUpStatus: string
{
    case PENDING = 'pending';
    case COMPLETED = 'completed';
    case MISSED = 'missed';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::PENDING => __('Pending'),
            self::COMPLETED => __('Completed'),
            self::MISSED => __('Missed'),
            self::CANCELLED => __('Cancelled'),
        };
    }
}
