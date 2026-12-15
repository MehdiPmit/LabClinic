<?php

namespace App\Enums;

enum ComplaintStatus: string
{
    case OPEN = 'open';
    case IN_PROGRESS = 'in_progress';
    case RESOLVED = 'resolved';
    case CLOSED = 'closed';

    public function label(): string
    {
        return match ($this) {
            self::OPEN => __('Open'),
            self::IN_PROGRESS => __('In progress'),
            self::RESOLVED => __('Resolved'),
            self::CLOSED => __('Closed'),
        };
    }
}
