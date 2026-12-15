<?php

namespace App\Enums;

enum SmsAttemptStatus: string
{
    case QUEUED = 'queued';
    case SENT = 'sent';
    case DELIVERED = 'delivered';
    case FAILED = 'failed';

    public function label(): string
    {
        return match ($this) {
            self::QUEUED => __('Queued'),
            self::SENT => __('Sent'),
            self::DELIVERED => __('Delivered'),
            self::FAILED => __('Failed'),
        };
    }
}
