import type { Appointment } from './appointment';
import type { Patient } from './patient';
import type { User } from './user';

export type DoctorReviewStatus = 'pending' | 'published' | 'hidden';
export type ComplaintStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export type Feedback = {
    id: number;
    patient_id: number;
    rating: number;
    comment: string | null;
    reviewed_at: string | null;
    reviewed_by: number | null;
    patient?: Patient | null;
    reviewer?: User | null;
    created_at?: string | null;
    updated_at?: string | null;
};

export type DoctorReview = {
    id: number;
    appointment_id: number;
    rating: number;
    comment: string | null;
    status: DoctorReviewStatus;
    status_label?: string;
    appointment?: Appointment | null;
    created_at?: string | null;
    updated_at?: string | null;
};

export type Complaint = {
    id: number;
    appointment_id: number;
    message: string;
    status: ComplaintStatus;
    status_label?: string;
    response: string | null;
    handled_by: number | null;
    resolved_at: string | null;
    appointment?: Appointment | null;
    handler?: User | null;
    created_at?: string | null;
    updated_at?: string | null;
};
