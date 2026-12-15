import type { User } from './user';

export type DepartmentStatus = 'active' | 'inactive';
export type DoctorStatus = 'active' | 'inactive';
export type DoctorSlotStatus = 'available' | 'booked' | 'blocked';

export type SelectOption<T extends string = string> = {
    value: T;
    label: string;
};

export type Department = {
    id: number;
    name: string;
    status: DepartmentStatus;
    status_label?: string;
    doctors_count?: number;
    created_at?: string | null;
    updated_at?: string | null;
};

export type DoctorSchedule = {
    id: number;
    doctor_id: number;
    weekday: number;
    start_time: string;
    end_time: string;
    slot_minutes: number;
    doctor?: Doctor;
    created_at?: string | null;
};

export type DoctorLeave = {
    id: number;
    doctor_id: number;
    starts_at: string;
    ends_at: string;
    reason: string | null;
    doctor?: Doctor;
    created_at?: string | null;
};

export type DoctorSlot = {
    id: number;
    doctor_id: number;
    starts_at: string;
    ends_at: string;
    status: DoctorSlotStatus;
    status_label?: string;
    doctor?: Doctor;
    created_at?: string | null;
};

export type Doctor = {
    id: number;
    user_id: number;
    department_id: number;
    registration_no: string | null;
    visit_fee: number;
    status: DoctorStatus;
    status_label?: string;
    user?: User | null;
    department?: Department | null;
    schedules?: DoctorSchedule[];
    leaves?: DoctorLeave[];
    created_at?: string | null;
    updated_at?: string | null;
};
