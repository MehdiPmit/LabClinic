<?php

namespace App\Enums;

enum PatientAssistantMessageRole: string
{
    case USER = 'user';
    case ASSISTANT = 'assistant';
}
