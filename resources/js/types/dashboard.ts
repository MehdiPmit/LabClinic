export type DashboardStatFormat = 'number' | 'currency' | 'text';

export type DashboardStat = {
    key: string;
    label: string;
    value: string;
    format?: DashboardStatFormat;
    description?: string | null;
};

export type SetupStepStatus = 'todo' | 'done' | 'coming_soon';

export type SetupStep = {
    key: string;
    label: string;
    description: string;
    status: SetupStepStatus;
};

export type DailyActivityPoint = {
    date: string;
    appointments: number;
    consultations: number;
};

export type AppointmentStatusBreakdownItem = {
    status: string;
    label: string;
    count: number;
};

export type PaymentMethodBreakdownItem = {
    method: string;
    label: string;
    amount: number;
};

export type DashboardCharts = {
    dailyActivity: DailyActivityPoint[];
    appointmentStatuses: AppointmentStatusBreakdownItem[];
    paymentMethods: PaymentMethodBreakdownItem[];
};

export type DashboardRoomSummary = {
    occupied_rooms: number;
    total_rooms: number;
    occupied_beds: number;
    total_beds: number;
    active_bookings: number;
};

export type DashboardBillingSummary = {
    total_billed: number;
    total_collected: number;
    total_refunded: number;
    net_collected: number;
    outstanding: number;
    open_bills_count: number;
};
