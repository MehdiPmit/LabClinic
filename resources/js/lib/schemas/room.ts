import { z } from 'zod';

export const roomStatusSchema = z.enum([
    'available',
    'occupied',
    'maintenance',
]);
export const bedStatusSchema = z.enum(['available', 'occupied', 'maintenance']);
export const roomBookingStatusSchema = z.enum([
    'reserved',
    'checked_in',
    'checked_out',
    'cancelled',
]);

export const roomTypeFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, 'Name is required.')
        .max(255, 'Name must be 255 characters or fewer.'),
    description: z.string(),
});

export type RoomTypeFormValues = z.infer<typeof roomTypeFormSchema>;

export const roomFormSchema = z.object({
    room_type_id: z.string().min(1, 'Room type is required.'),
    room_no: z
        .string()
        .trim()
        .min(1, 'Room number is required.')
        .max(255, 'Room number must be 255 characters or fewer.'),
    daily_charge: z
        .string()
        .trim()
        .min(1, 'Daily charge is required.')
        .refine(
            (value) => !Number.isNaN(Number(value)) && Number(value) >= 0,
            'Daily charge must be a valid non-negative amount.',
        ),
    status: roomStatusSchema,
});

export type RoomFormValues = z.infer<typeof roomFormSchema>;

export const bedFormSchema = z.object({
    room_id: z.string().min(1, 'Room is required.'),
    bed_no: z
        .string()
        .trim()
        .min(1, 'Bed number is required.')
        .max(255, 'Bed number must be 255 characters or fewer.'),
    daily_charge: z
        .string()
        .trim()
        .min(1, 'Daily charge is required.')
        .refine(
            (value) => !Number.isNaN(Number(value)) && Number(value) >= 0,
            'Daily charge must be a valid non-negative amount.',
        ),
    status: bedStatusSchema,
});

export type BedFormValues = z.infer<typeof bedFormSchema>;

export const roomBlockFormSchema = z
    .object({
        room_id: z.string().min(1, 'Room is required.'),
        bed_id: z.string(),
        starts_at: z.string().min(1, 'Start date & time is required.'),
        ends_at: z.string().min(1, 'End date & time is required.'),
        reason: z.string(),
    })
    .refine((data) => data.ends_at > data.starts_at, {
        message: 'Block end time must be after start time.',
        path: ['ends_at'],
    });

export type RoomBlockFormValues = z.infer<typeof roomBlockFormSchema>;

export const roomBookingFormSchema = z
    .object({
        patient_id: z.string().min(1, 'Patient is required.'),
        room_id: z.string().min(1, 'Room is required.'),
        bed_id: z.string(),
        doctor_id: z.string(),
        starts_at: z.string().min(1, 'Start date & time is required.'),
        ends_at: z.string().min(1, 'End date & time is required.'),
        daily_charge: z
            .string()
            .trim()
            .refine(
                (value) =>
                    value === '' ||
                    (!Number.isNaN(Number(value)) && Number(value) >= 0),
                'Daily charge must be a valid non-negative amount.',
            ),
        status: roomBookingStatusSchema,
    })
    .refine((data) => data.ends_at > data.starts_at, {
        message: 'Booking end time must be after start time.',
        path: ['ends_at'],
    });

export type RoomBookingFormValues = z.infer<typeof roomBookingFormSchema>;
