import type { PatientReport } from './clinical';
import type { Doctor } from './doctor';
import type { Patient } from './patient';
import type { User } from './user';

export type RoomStatus = 'available' | 'occupied' | 'maintenance';
export type BedStatus = 'available' | 'occupied' | 'maintenance';
export type RoomBookingStatus =
    | 'reserved'
    | 'checked_in'
    | 'checked_out'
    | 'cancelled';

export type RoomType = {
    id: number;
    name: string;
    description: string | null;
    rooms_count?: number;
    created_at?: string | null;
    updated_at?: string | null;
};

export type Bed = {
    id: number;
    room_id: number;
    bed_no: string;
    daily_charge: number;
    status: BedStatus;
    status_label?: string;
    room?: Room | null;
    created_at?: string | null;
    updated_at?: string | null;
};

export type Room = {
    id: number;
    room_type_id: number;
    room_no: string;
    daily_charge: number;
    status: RoomStatus;
    status_label?: string;
    beds_count?: number;
    room_type?: RoomType | null;
    beds?: Bed[];
    created_at?: string | null;
    updated_at?: string | null;
};

export type RoomBlock = {
    id: number;
    room_id: number;
    bed_id: number | null;
    starts_at: string;
    ends_at: string;
    reason: string | null;
    room?: Room | null;
    bed?: Bed | null;
    created_at?: string | null;
    updated_at?: string | null;
};

export type RoomBookingMedication = {
    id: number;
    room_booking_id: number;
    medicine_id: number | null;
    medicine_name: string;
    dose: string | null;
    frequency: string | null;
    quantity: number;
    unit_price: number;
    line_total: number;
    instructions: string | null;
    created_by: number;
    created_at?: string | null;
};

export type RoomBookingServiceItem = {
    id: number;
    room_booking_id: number;
    service_id: number | null;
    service_name: string;
    quantity: number;
    unit_price: number;
    line_total: number;
    notes: string | null;
    created_by: number;
    created_at?: string | null;
};

export type RoomBooking = {
    id: number;
    patient_id: number;
    room_id: number;
    bed_id: number | null;
    doctor_id: number | null;
    starts_at: string;
    ends_at: string;
    daily_charge: number;
    status: RoomBookingStatus;
    status_label?: string;
    checked_in_at: string | null;
    checked_out_at: string | null;
    created_by: number;
    patient?: Patient | null;
    room?: Room | null;
    bed?: Bed | null;
    doctor?: Doctor | null;
    medications?: RoomBookingMedication[];
    services?: RoomBookingServiceItem[];
    reports?: PatientReport[];
    bill_id?: number | null;
    creator?: User | null;
    created_at?: string | null;
    updated_at?: string | null;
};
