import { z } from 'zod';

export const clinicSettingFormSchema = z.object({
    clinic_name: z.string().trim().min(1, 'Clinic name is required.').max(255),
    address: z.string().trim().min(1, 'Address is required.').max(2000),
    phone: z.string().trim().min(1, 'Phone number is required.').max(255),
    ambulance_phone: z
        .string()
        .trim()
        .min(1, 'Ambulance phone is required.')
        .max(255),
    latitude: z
        .string()
        .trim()
        .refine(
            (v) =>
                v === '' ||
                (!Number.isNaN(Number(v)) &&
                    Number(v) >= -90 &&
                    Number(v) <= 90),
            'Latitude must be between -90 and 90.',
        ),
    longitude: z
        .string()
        .trim()
        .refine(
            (v) =>
                v === '' ||
                (!Number.isNaN(Number(v)) &&
                    Number(v) >= -180 &&
                    Number(v) <= 180),
            'Longitude must be between -180 and 180.',
        ),
    prescription_header: z.string().max(4000),
    receipt_header: z.string().max(4000),
    visit_reminder_minutes: z
        .string()
        .regex(/^\d+$/, 'Must be a whole number of minutes.'),
    followup_reminder_minutes: z
        .string()
        .regex(/^\d+$/, 'Must be a whole number of minutes.'),
});

export type ClinicSettingFormValues = z.infer<typeof clinicSettingFormSchema>;
