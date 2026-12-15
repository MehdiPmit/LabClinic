<?php

namespace App\Enums;

enum PrescriptionStatus: string
{
    case DRAFT = 'draft';
    case ISSUED = 'issued';
    case SHARED = 'shared';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => __('Draft'),
            self::ISSUED => __('Issued'),
            self::SHARED => __('Shared'),
            self::CANCELLED => __('Cancelled'),
        };
    }
}
