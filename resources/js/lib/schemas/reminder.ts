import { z } from 'zod';

export const reminderKindSchema = z.enum([
    'appointment_visit',
    'follow_up',
    'medication',
]);

export const reminderStatusSchema = z.enum([
    'pending',
    'sent',
    'failed',
    'skipped',
]);

export const reminderFormSchema = z.object({
    patient_id: z.string().min(1, 'Patient is required.'),
    appointment_id: z.string(),
    follow_up_id: z.string(),
    kind: reminderKindSchema,
    send_at: z.string().min(1, 'Send date & time is required.'),
    status: reminderStatusSchema,
});

export type ReminderFormValues = z.infer<typeof reminderFormSchema>;
