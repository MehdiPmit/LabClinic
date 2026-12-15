<?php

namespace App\Enums;

enum ReminderKind: string
{
    case APPOINTMENT_VISIT = 'appointment_visit';
    case FOLLOW_UP = 'follow_up';
    case MEDICATION = 'medication';

    public function label(): string
    {
        return match ($this) {
            self::APPOINTMENT_VISIT => __('Appointment visit'),
            self::FOLLOW_UP => __('Follow-up'),
            self::MEDICATION => __('Medication'),
        };
    }
}
