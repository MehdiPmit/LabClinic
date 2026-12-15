<?php

namespace App\Enums;

enum AppointmentStatus: string
{
    case REQUESTED = 'requested';
    case CONFIRMED = 'confirmed';
    case CHECKED_IN = 'checked_in';
    case READY_FOR_DOCTOR = 'ready_for_doctor';
    case IN_CONSULTATION = 'in_consultation';
    case COMPLETED = 'completed';
    case CANCELLED = 'cancelled';
    case NO_SHOW = 'no_show';

    public function label(): string
    {
        return match ($this) {
            self::REQUESTED => __('Requested'),
            self::CONFIRMED => __('Confirmed'),
            self::CHECKED_IN => __('Checked in'),
            self::READY_FOR_DOCTOR => __('Ready for doctor'),
            self::IN_CONSULTATION => __('In consultation'),
            self::COMPLETED => __('Completed'),
            self::CANCELLED => __('Cancelled'),
            self::NO_SHOW => __('No show'),
        };
    }

    public function releasesSlot(): bool
    {
        return match ($this) {
            self::CANCELLED, self::NO_SHOW => true,
            default => false,
        };
    }
}
