import { describe, expect, it } from 'vitest';
import {
    patientFormSchema,
    patientMatchReviewFormSchema,
} from '@/lib/schemas/patient';

describe('patientFormSchema', () => {
    it('accepts valid patient data', () => {
        const result = patientFormSchema.safeParse({
            user_id: '',
            patient_no: '',
            name: 'Jane Doe',
            phone: '01711223344',
            birth_date: '1992-05-10',
            reported_age: '34',
            address: 'Dhaka',
            blood_group: 'O+',
            health_notes: '',
        });

        expect(result.success).toBe(true);
    });

    it('rejects missing name, phone, or out-of-range age', () => {
        const result = patientFormSchema.safeParse({
            user_id: '',
            patient_no: '',
            name: '',
            phone: '',
            birth_date: '',
            reported_age: '200',
            address: '',
            blood_group: '',
            health_notes: '',
        });

        expect(result.success).toBe(false);
    });
});

describe('patientMatchReviewFormSchema', () => {
    it('validates match review payloads', () => {
        expect(
            patientMatchReviewFormSchema.safeParse({
                patient_id: 1,
                candidate_id: 2,
                decision: 'different_person',
            }).success,
        ).toBe(true);

        expect(
            patientMatchReviewFormSchema.safeParse({
                patient_id: 1,
                candidate_id: 2,
                decision: 'invalid',
            }).success,
        ).toBe(false);
    });
});
