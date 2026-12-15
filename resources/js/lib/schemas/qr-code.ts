import { z } from 'zod';

export const qrCodeFormSchema = z
    .object({
        patient_id: z.string(),
        prescription_id: z.string(),
        expires_at: z.string(),
    })
    .refine(
        (values) => values.patient_id !== '' || values.prescription_id !== '',
        {
            message: 'Select a patient or prescription.',
            path: ['patient_id'],
        },
    );

export type QrCodeFormValues = z.infer<typeof qrCodeFormSchema>;
