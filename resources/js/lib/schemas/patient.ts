import { z } from 'zod';

export const bloodGroupSchema = z.enum([
    'A+',
    'A-',
    'B+',
    'B-',
    'AB+',
    'AB-',
    'O+',
    'O-',
]);

export const patientMatchDecisionSchema = z.enum([
    'same_patient',
    'different_person',
]);

export const patientFormSchema = z
    .object({
        account_mode: z.enum(['none', 'link', 'create']),
        user_id: z.string(),
        login_email: z.string().trim(),
        login_password: z.string(),
        patient_no: z
            .string()
            .trim()
            .max(255, 'Patient number must be 255 characters or fewer.'),
        name: z
            .string()
            .trim()
            .min(1, 'Name is required.')
            .max(255, 'Name must be 255 characters or fewer.'),
        phone: z
            .string()
            .trim()
            .min(1, 'Phone is required.')
            .max(255, 'Phone must be 255 characters or fewer.'),
        birth_date: z.string(),
        reported_age: z
            .string()
            .trim()
            .refine(
                (value) =>
                    value === '' ||
                    (/^\d+$/.test(value) &&
                        Number(value) >= 0 &&
                        Number(value) <= 150),
                'Age must be between 0 and 150.',
            ),
        address: z.string(),
        blood_group: z.union([z.literal(''), bloodGroupSchema]),
        health_notes: z.string(),
    })
    .superRefine((data, ctx) => {
        if (data.account_mode === 'create') {
            if (
                !data.login_email ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.login_email)
            ) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ['login_email'],
                    message: 'Valid login email is required.',
                });
            }
            if (!data.login_password || data.login_password.length < 6) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ['login_password'],
                    message: 'Password must be at least 6 characters.',
                });
            }
        }
    });

export type PatientFormValues = z.infer<typeof patientFormSchema>;

export const patientMatchReviewFormSchema = z.object({
    patient_id: z.number().int().positive(),
    candidate_id: z.number().int().positive(),
    decision: patientMatchDecisionSchema,
});

export type PatientMatchReviewFormValues = z.infer<
    typeof patientMatchReviewFormSchema
>;
