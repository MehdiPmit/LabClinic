<?php

namespace App\Enums;

enum PatientMatchDecision: string
{
    case SAME_PATIENT = 'same_patient';
    case DIFFERENT_PERSON = 'different_person';

    public function label(): string
    {
        return match ($this) {
            self::SAME_PATIENT => __('Same patient'),
            self::DIFFERENT_PERSON => __('Different person'),
        };
    }
}
