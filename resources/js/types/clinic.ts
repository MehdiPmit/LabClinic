export type ClinicSetting = {
    id?: number | null;
    clinic_name: string;
    address: string;
    phone: string;
    ambulance_phone: string;
    latitude: string | null;
    longitude: string | null;
    prescription_header: string | null;
    receipt_header: string | null;
    visit_reminder_minutes: number;
    followup_reminder_minutes: number;
    updated_at?: string | null;
};
