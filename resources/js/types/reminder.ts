import type { Appointment } from './appointment';
import type { FollowUp } from './clinical';
import type { Patient } from './patient';

export type ReminderKind = 'appointment_visit' | 'follow_up' | 'medication';
export type ReminderStatus = 'pending' | 'sent' | 'failed' | 'skipped';
export type SmsAttemptStatus = 'queued' | 'sent' | 'delivered' | 'failed';

export type SmsAttempt = {
    id: number;
    reminder_id: number;
    recipient: string;
    provider_reference: string | null;
    status: SmsAttemptStatus;
    status_label?: string;
    attempted_at: string;
    error_message: string | null;
    reminder?: Reminder | null;
    created_at?: string | null;
};

export type Reminder = {
    id: number;
    patient_id: number;
    appointment_id: number | null;
    follow_up_id: number | null;
    medication_time_id: number | null;
    kind: ReminderKind;
    kind_label?: string;
    send_at: string;
    status: ReminderStatus;
    status_label?: string;
    dedupe_key: string;
    patient?: Patient | null;
    appointment?: Appointment | null;
    follow_up?: FollowUp | null;
    sms_attempts?: SmsAttempt[];
    created_at?: string | null;
    updated_at?: string | null;
};
