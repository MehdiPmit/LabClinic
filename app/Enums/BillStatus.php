<?php

namespace App\Enums;

enum BillStatus: string
{
    case DRAFT = 'draft';
    case ISSUED = 'issued';
    case PARTIAL = 'partial';
    case PAID = 'paid';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => __('Draft'),
            self::ISSUED => __('Issued'),
            self::PARTIAL => __('Partial'),
            self::PAID => __('Paid'),
            self::CANCELLED => __('Cancelled'),
        };
    }
}
