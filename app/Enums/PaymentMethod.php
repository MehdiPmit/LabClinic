<?php

namespace App\Enums;

enum PaymentMethod: string
{
    case CASH = 'cash';
    case CARD = 'card';
    case BANK_TRANSFER = 'bank_transfer';
    case MOBILE_BANKING = 'mobile_banking';
    case OTHER = 'other';

    public function label(): string
    {
        return match ($this) {
            self::CASH => __('Cash'),
            self::CARD => __('Card'),
            self::BANK_TRANSFER => __('Bank transfer'),
            self::MOBILE_BANKING => __('Mobile banking'),
            self::OTHER => __('Other'),
        };
    }
}
