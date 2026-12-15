<?php

namespace App\Enums;

enum UserRole: string
{
    case SUPER_ADMIN = 'Super Admin';
    case ADMIN = 'Admin';
    case DOCTOR = 'Doctor';
    case PATIENT = 'Patient';
    case MEMBER = 'Member';

    public function label(): string
    {
        return $this->value;
    }
}
