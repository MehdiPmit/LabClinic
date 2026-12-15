import type { Appointment } from './appointment';
import type { Patient } from './patient';
import type { RoomBooking } from './room';
import type { User } from './user';

export type ServiceStatus = 'active' | 'inactive';
export type BillStatus = 'draft' | 'issued' | 'partial' | 'paid' | 'cancelled';
export type PaymentMethod =
    | 'cash'
    | 'card'
    | 'bank_transfer'
    | 'mobile_banking'
    | 'other';

export type ClinicService = {
    id: number;
    name: string;
    price: number;
    status: ServiceStatus;
    status_label?: string;
    created_at?: string | null;
    updated_at?: string | null;
};

export type BillItem = {
    id: number;
    bill_id: number;
    service_id: number | null;
    appointment_id: number | null;
    room_booking_id: number | null;
    description: string;
    quantity: number;
    unit_price: number;
    line_total: number;
    service?: ClinicService | null;
    appointment?: Appointment | null;
    room_booking?: RoomBooking | null;
    bill?: Bill | null;
    created_at?: string | null;
    updated_at?: string | null;
};

export type Refund = {
    id: number;
    payment_id: number;
    amount: number;
    reason: string;
    reference: string | null;
    refunded_at: string;
    processed_by: number;
    payment?: Payment | null;
    processor?: User | null;
    created_at?: string | null;
    updated_at?: string | null;
};

export type Payment = {
    id: number;
    bill_id: number;
    receipt_no: string;
    amount: number;
    refunded_amount: number;
    refundable_amount: number;
    method: PaymentMethod;
    method_label?: string;
    reference: string | null;
    paid_at: string;
    received_by: number;
    bill?: Bill | null;
    receiver?: User | null;
    refunds?: Refund[];
    created_at?: string | null;
    updated_at?: string | null;
};

export type Bill = {
    id: number;
    patient_id: number;
    bill_no: string;
    status: BillStatus;
    status_label?: string;
    issued_at: string;
    discount: number;
    subtotal: number;
    total: number;
    paid_amount: number;
    refunded_amount: number;
    net_paid: number;
    balance_due: number;
    created_by: number;
    cancel_reason: string | null;
    patient?: Patient | null;
    creator?: User | null;
    items?: BillItem[];
    payments?: Payment[];
    created_at?: string | null;
    updated_at?: string | null;
};

export type BillDeskSummary = {
    today_billed: number;
    today_collected: number;
    outstanding_due: number;
};

export type PaymentDeskSummary = {
    total_collected: number;
    total_refunded: number;
    net_collected: number;
    today_collected: number;
};
