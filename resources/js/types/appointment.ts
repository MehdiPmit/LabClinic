import type { Bill } from './billing';
import type { Consultation } from './clinical';
import type { Doctor, DoctorSlot } from './doctor';
import type { Patient } from './patient';
import type { User } from './user';

export type AppointmentStatus =
    | 'requested'
    | 'confirmed'
    | 'checked_in'
    | 'ready_for_doctor'
    | 'in_consultation'
    | 'completed'
    | 'cancelled'
    | 'no_show';

export type AppointmentHistory = {
    id: number;
    appointment_id: number;
    old_slot_id: number | null;
    new_slot_id: number | null;
    status: AppointmentStatus;
    status_label?: string;
    reason: string | null;
    changed_by: number;
    old_slot?: DoctorSlot | null;
    new_slot?: DoctorSlot | null;
    changer?: User | null;
    created_at?: string | null;
};

export type Appointment = {
    id: number;
    patient_id: number;
    doctor_id: number;
    slot_id: number | null;
    active_slot_id: number | null;
    status: AppointmentStatus;
    status_label?: string;
    requested_at: string;
    booked_fee: number | null;
    checked_in_at: string | null;
    queue_no: number | null;
    created_by: number;
    patient?: Patient | null;
    doctor?: Doctor | null;
    slot?: DoctorSlot | null;
    active_slot?: DoctorSlot | null;
    creator?: User | null;
    consultation?: Consultation | null;
    history?: AppointmentHistory[];
    created_at?: string | null;
    updated_at?: string | null;
};

export type PendingFollowUpSummary = {
    id: number;
    patient_id: number;
    visit_date: string;
    notes: string | null;
};

export type BookedSerialFlash = {
    appointment: Appointment;
    bill: Bill | null;
    is_new_patient: boolean;
    resolved_follow_ups: number;
};
