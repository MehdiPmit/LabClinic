import { z } from 'zod';

export const appointmentStatusSchema = z.enum([
    'requested',
    'confirmed',
    'checked_in',
    'ready_for_doctor',
    'in_consultation',
    'completed',
    'cancelled',
    'no_show',
]);

export const appointmentFormSchema = z.object({
    patient_id: z.string().min(1, 'Patient is required.'),
    doctor_id: z.string().min(1, 'Doctor is required.'),
    slot_id: z.string(),
    status: appointmentStatusSchema,
    requested_at: z.string().min(1, 'Requested time is required.'),
    booked_fee: z
        .string()
        .trim()
        .refine(
            (value) =>
                value === '' ||
                (!Number.isNaN(Number(value)) && Number(value) >= 0),
            'Booked fee must be a valid non-negative amount.',
        ),
    reason: z.string(),
});

export type AppointmentFormValues = z.infer<typeof appointmentFormSchema>;

export const appointmentTransitionFormSchema = z.object({
    status: appointmentStatusSchema,
    new_slot_id: z.string(),
    queue_no: z
        .string()
        .trim()
        .refine(
            (value) =>
                value === '' || (/^\d+$/.test(value) && Number(value) >= 1),
            'Queue number must be at least 1.',
        ),
    reason: z.string(),
});

export type AppointmentTransitionFormValues = z.infer<
    typeof appointmentTransitionFormSchema
>;
