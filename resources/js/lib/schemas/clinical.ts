import { z } from 'zod';

export const medicineStatusSchema = z.enum(['active', 'inactive']);
export const prescriptionStatusSchema = z.enum(['draft', 'issued', 'shared']);
export const followUpStatusSchema = z.enum([
    'pending',
    'completed',
    'missed',
    'cancelled',
]);
export const medicationScheduleStatusSchema = z.enum([
    'active',
    'paused',
    'completed',
    'cancelled',
]);

export const consultationFormSchema = z.object({
    appointment_id: z.string().min(1, 'Appointment is required.'),
    symptoms: z.string(),
    observations: z.string(),
    diagnosis: z.string(),
    treatment_notes: z.string(),
    complete: z.boolean(),
    follow_up_date: z.string(),
    follow_up_notes: z.string().max(1000),
});

export type ConsultationFormValues = z.infer<typeof consultationFormSchema>;

export const medicineFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, 'Name is required.')
        .max(255, 'Name must be 255 characters or fewer.'),
    mrp_price: z
        .string()
        .trim()
        .refine(
            (value) =>
                value === '' ||
                (!Number.isNaN(Number(value)) && Number(value) >= 0),
            'Box MRP price must be a valid non-negative amount.',
        ),
    pack_size: z
        .string()
        .trim()
        .refine(
            (value) =>
                value === '' ||
                (Number.isInteger(Number(value)) && Number(value) >= 1),
            'Pieces per box must be at least 1.',
        ),
    piece_price: z
        .string()
        .trim()
        .refine(
            (value) =>
                value === '' ||
                (!Number.isNaN(Number(value)) && Number(value) >= 0),
            'Per-piece price must be a valid non-negative amount.',
        ),
    information_url: z
        .string()
        .trim()
        .refine(
            (value) => value === '' || /^https?:\/\/.+/.test(value),
            'Information URL must be a valid URL.',
        ),
    status: medicineStatusSchema,
});

export type MedicineFormValues = z.infer<typeof medicineFormSchema>;

export const prescriptionItemSchema = z.object({
    medicine_id: z.string(),
    medicine_name: z
        .string()
        .trim()
        .min(1, 'Medicine name is required.')
        .max(255, 'Medicine name must be 255 characters or fewer.'),
    dose: z.string().trim().min(1, 'Dose is required.').max(255),
    frequency: z.string().trim().min(1, 'Frequency is required.').max(255),
    duration: z.string().trim().min(1, 'Duration is required.').max(255),
    instructions: z.string(),
    information_url: z.string(),
});

export const prescriptionFormSchema = z.object({
    consultation_id: z.string().min(1, 'Consultation is required.'),
    prescription_no: z.string().trim().max(255),
    issued_at: z.string().min(1, 'Issued time is required.'),
    status: prescriptionStatusSchema,
    shared_at: z.string(),
    items: z
        .array(prescriptionItemSchema)
        .min(1, 'At least one medicine item is required.'),
});

export type PrescriptionFormValues = z.infer<typeof prescriptionFormSchema>;

export const patientReportFormSchema = z.object({
    patient_id: z.string().min(1, 'Patient is required.'),
    consultation_id: z.string(),
    title: z
        .string()
        .trim()
        .min(1, 'Title is required.')
        .max(255, 'Title must be 255 characters or fewer.'),
    report_date: z.string().min(1, 'Report date is required.'),
    shared_at: z.string(),
    storage_key: z.string(),
    mime_type: z.string(),
    file: z.instanceof(File).nullable(),
});

export type PatientReportFormValues = z.infer<typeof patientReportFormSchema>;

export const followUpFormSchema = z.object({
    consultation_id: z.string().min(1, 'Consultation is required.'),
    visit_date: z.string().min(1, 'Visit date is required.'),
    status: followUpStatusSchema,
    notes: z.string(),
});

export type FollowUpFormValues = z.infer<typeof followUpFormSchema>;

export const medicationScheduleFormSchema = z
    .object({
        prescription_item_id: z
            .string()
            .min(1, 'Prescription medicine is required.'),
        start_date: z.string().min(1, 'Start date is required.'),
        end_date: z.string().min(1, 'End date is required.'),
        status: medicationScheduleStatusSchema,
        taking_times: z
            .array(
                z
                    .string()
                    .regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Use HH:MM time format.'),
            )
            .min(1, 'Add at least one taking time.'),
    })
    .refine(
        (values) =>
            !values.start_date ||
            !values.end_date ||
            values.end_date >= values.start_date,
        {
            message: 'End date must be on or after start date.',
            path: ['end_date'],
        },
    );

export type MedicationScheduleFormValues = z.infer<
    typeof medicationScheduleFormSchema
>;
