import type { Prescription } from './clinical';
import type { Patient } from './patient';

export type QrCodeState = 'active' | 'expired' | 'revoked';

export type QrCode = {
    id: number;
    patient_id: number | null;
    prescription_id: number | null;
    token_preview: string;
    state: QrCodeState;
    state_label?: string;
    expires_at: string | null;
    revoked_at: string | null;
    patient?: Patient | null;
    prescription?: Prescription | null;
    created_at?: string | null;
    updated_at?: string | null;
};

export type IssuedQrPayload = {
    id: number;
    token: string;
    verification_url: string;
    svg_data_uri: string;
    patient_name?: string | null;
    prescription_no?: string | null;
    expires_at?: string | null;
};
