import type { Appointment } from './appointment';
import type { Patient } from './patient';
import type { User } from './user';

export type MedicineStatus = 'active' | 'inactive';
export type PrescriptionStatus = 'draft' | 'issued' | 'shared';
export type FollowUpStatus = 'pending' | 'completed' | 'missed' | 'cancelled';
export type MedicationScheduleStatus =
    | 'active'
    | 'paused'
    | 'completed'
    | 'cancelled';

export type Medicine = {
    id: number;
    name: string;
    mrp_price: number;
    pack_size: number;
    piece_price: number;
    information_url: string | null;
    status: MedicineStatus;
    status_label?: string;
    created_at?: string | null;
    updated_at?: string | null;
};

export type MedicationTime = {
    id: number;
    medication_schedule_id: number;
    taking_time: string;
};

export type MedicationSchedule = {
    id: number;
    prescription_item_id: number;
    start_date: string;
    end_date: string;
    status: MedicationScheduleStatus;
    status_label?: string;
    created_by: number;
    prescription_item?: PrescriptionItem | null;
    creator?: User | null;
    times?: MedicationTime[];
    created_at?: string | null;
    updated_at?: string | null;
};

export type PrescriptionItem = {
    id: number;
    prescription_id: number;
    medicine_id: number | null;
    medicine_name: string;
    dose: string;
    frequency: string;
    duration: string;
    instructions: string | null;
    information_url: string | null;
    medicine?: Medicine | null;
    prescription?: Prescription | null;
    medication_schedules?: MedicationSchedule[];
};

export type Prescription = {
    id: number;
    consultation_id: number;
    prescription_no: string;
    issued_at: string;
    status: PrescriptionStatus;
    status_label?: string;
    shared_at: string | null;
    consultation?: Consultation | null;
    items?: PrescriptionItem[];
    created_at?: string | null;
    updated_at?: string | null;
};

export type PatientReport = {
    id: number;
    patient_id: number;
    consultation_id: number | null;
    title: string;
    storage_key: string;
    mime_type: string;
    report_date: string;
    shared_at: string | null;
    uploaded_by: number;
    patient?: Patient | null;
    consultation?: Consultation | null;
    uploader?: User | null;
    created_at?: string | null;
    updated_at?: string | null;
};

export type FollowUp = {
    id: number;
    consultation_id: number;
    visit_date: string;
    status: FollowUpStatus;
    status_label?: string;
    notes: string | null;
    consultation?: Consultation | null;
    created_at?: string | null;
    updated_at?: string | null;
};

export type Consultation = {
    id: number;
    appointment_id: number;
    symptoms: string | null;
    observations: string | null;
    diagnosis: string | null;
    treatment_notes: string | null;
    completed_at: string | null;
    appointment?: Appointment | null;
    prescriptions?: Prescription[];
    follow_ups?: FollowUp[];
    patient_reports?: PatientReport[];
    created_at?: string | null;
    updated_at?: string | null;
};

export type PatientClinicalHistory = {
    consultations: Consultation[];
    reports: PatientReport[];
};
