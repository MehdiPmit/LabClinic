import { z } from 'zod';

export const doctorReviewStatusSchema = z.enum([
    'pending',
    'published',
    'hidden',
]);

export const complaintStatusSchema = z.enum([
    'open',
    'in_progress',
    'resolved',
    'closed',
]);

export const feedbackFormSchema = z.object({
    patient_id: z.string().min(1, 'Patient is required.'),
    rating: z.string().regex(/^[1-5]$/, 'Rating must be between 1 and 5.'),
    comment: z.string().max(2000),
    mark_reviewed: z.boolean(),
});

export type FeedbackFormValues = z.infer<typeof feedbackFormSchema>;

export const doctorReviewFormSchema = z.object({
    appointment_id: z.string().min(1, 'Appointment is required.'),
    rating: z.string().regex(/^[1-5]$/, 'Rating must be between 1 and 5.'),
    comment: z.string().max(2000),
    status: doctorReviewStatusSchema,
});

export type DoctorReviewFormValues = z.infer<typeof doctorReviewFormSchema>;

export const complaintFormSchema = z.object({
    appointment_id: z.string().min(1, 'Appointment is required.'),
    message: z
        .string()
        .trim()
        .min(1, 'Complaint message is required.')
        .max(4000),
    status: complaintStatusSchema,
    response: z.string().max(4000),
});

export type ComplaintFormValues = z.infer<typeof complaintFormSchema>;
