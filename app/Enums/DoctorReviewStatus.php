<?php

namespace App\Enums;

enum DoctorReviewStatus: string
{
    case PENDING = 'pending';
    case PUBLISHED = 'published';
    case HIDDEN = 'hidden';

    public function label(): string
    {
        return match ($this) {
            self::PENDING => __('Pending'),
            self::PUBLISHED => __('Published'),
            self::HIDDEN => __('Hidden'),
        };
    }
}
