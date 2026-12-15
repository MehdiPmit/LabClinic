import type { User } from './user';

export type BloodGroup =
    | 'A+'
    | 'A-'
    | 'B+'
    | 'B-'
    | 'AB+'
    | 'AB-'
    | 'O+'
    | 'O-';

export type PatientMatchDecision = 'same_patient' | 'different_person';

export type PatientMatchReview = {
    id: number;
    patient_id: number;
    candidate_id: number;
    decision: PatientMatchDecision;
    decision_label?: string;
    reviewed_by: number;
    patient?: Patient;
    candidate?: Patient;
    reviewer?: User;
    created_at: string;
    updated_at?: string;
};

export type ReminderPreference = {
    id: number;
    patient_id: number;
    medicine_sms: boolean;
    visit_sms: boolean;
    followup_sms: boolean;
    patient?: Patient | null;
    created_at?: string | null;
    updated_at?: string | null;
};

export type PatientDeskStats = {
    total_patients: number;
    today_registered: number;
    this_month: number;
    with_consultations: number;
};

export type Patient = {
    id: number;
    user_id: number | null;
    patient_no: string;
    name: string;
    phone: string;
    birth_date: string | null;
    reported_age: number | null;
    address: string | null;
    blood_group: BloodGroup | null;
    blood_group_label?: string | null;
    health_notes: string | null;
    created_by: number;
    appointments_count?: number;
    bills_count?: number;
    total_paid?: number;
    user?: User | null;
    creator?: User | null;
    match_reviews?: PatientMatchReview[];
    reminder_preference?: ReminderPreference | null;
    created_at: string;
    updated_at?: string;
};
