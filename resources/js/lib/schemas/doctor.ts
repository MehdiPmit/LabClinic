import { z } from 'zod';

export const departmentStatusSchema = z.enum(['active', 'inactive']);
export const doctorStatusSchema = z.enum(['active', 'inactive']);
export const doctorAccountModeSchema = z.enum(['existing', 'create']);
export const doctorSlotStatusSchema = z.enum([
    'available',
    'booked',
    'blocked',
]);

export const departmentFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, 'Name is required.')
        .max(255, 'Name must be 255 characters or fewer.'),
    status: departmentStatusSchema,
});

export type DepartmentFormValues = z.infer<typeof departmentFormSchema>;

export const doctorScheduleEntrySchema = z
    .object({
        weekday: z.string().min(1, 'Weekday is required.'),
        start_time: z.string().min(1, 'Start time is required.'),
        end_time: z.string().min(1, 'End time is required.'),
        slot_minutes: z
            .string()
            .trim()
            .refine(
                (value) =>
                    /^\d+$/.test(value) &&
                    Number(value) >= 5 &&
                    Number(value) <= 480,
                'Slot duration must be between 5 and 480 minutes.',
            ),
    })
    .refine((data) => data.end_time > data.start_time, {
        message: 'End time must be after start time.',
        path: ['end_time'],
    });

export type DoctorScheduleEntryValues = z.infer<
    typeof doctorScheduleEntrySchema
>;

export const doctorFormSchema = z
    .object({
        account_mode: doctorAccountModeSchema,
        user_id: z.string(),
        name: z
            .string()
            .trim()
            .min(1, 'Doctor name is required.')
            .max(255, 'Name must be 255 characters or fewer.'),
        email: z
            .string()
            .trim()
            .min(1, 'Email address is required.')
            .email('Enter a valid email address.')
            .max(255, 'Email must be 255 characters or fewer.'),
        password: z
            .string()
            .max(255, 'Password must be 255 characters or fewer.'),
        department_id: z.string().min(1, 'Department is required.'),
        registration_no: z
            .string()
            .trim()
            .max(255, 'Registration number must be 255 characters or fewer.'),
        visit_fee: z
            .string()
            .trim()
            .min(1, 'Visit fee is required.')
            .refine(
                (value) => !Number.isNaN(Number(value)) && Number(value) >= 0,
                'Visit fee must be a valid non-negative amount.',
            ),
        status: doctorStatusSchema,
        schedules: z.array(doctorScheduleEntrySchema),
    })
    .superRefine((data, ctx) => {
        if (data.password !== '' && data.password.length < 6) {
            ctx.addIssue({
                code: 'custom',
                message: 'Password must be at least 6 characters.',
                path: ['password'],
            });
        }
    });

export type DoctorFormValues = z.infer<typeof doctorFormSchema>;

export const doctorScheduleFormSchema = z
    .object({
        doctor_id: z.string().min(1, 'Doctor is required.'),
        weekday: z.string().min(1, 'Weekday is required.'),
        start_time: z.string().min(1, 'Start time is required.'),
        end_time: z.string().min(1, 'End time is required.'),
        slot_minutes: z
            .string()
            .trim()
            .refine(
                (value) =>
                    /^\d+$/.test(value) &&
                    Number(value) >= 5 &&
                    Number(value) <= 480,
                'Slot duration must be between 5 and 480 minutes.',
            ),
    })
    .refine((data) => data.end_time > data.start_time, {
        message: 'End time must be after start time.',
        path: ['end_time'],
    });

export type DoctorScheduleFormValues = z.infer<typeof doctorScheduleFormSchema>;

export const doctorLeaveFormSchema = z
    .object({
        doctor_id: z.string().min(1, 'Doctor is required.'),
        starts_at: z.string().min(1, 'Start date & time is required.'),
        ends_at: z.string().min(1, 'End date & time is required.'),
        reason: z.string(),
    })
    .refine((data) => data.ends_at > data.starts_at, {
        message: 'Leave end time must be after start time.',
        path: ['ends_at'],
    });

export type DoctorLeaveFormValues = z.infer<typeof doctorLeaveFormSchema>;

export const doctorSlotFormSchema = z
    .object({
        doctor_id: z.string().min(1, 'Doctor is required.'),
        starts_at: z.string().min(1, 'Start date & time is required.'),
        ends_at: z.string().min(1, 'End date & time is required.'),
        status: doctorSlotStatusSchema,
    })
    .refine((data) => data.ends_at > data.starts_at, {
        message: 'Slot end time must be after start time.',
        path: ['ends_at'],
    });

export type DoctorSlotFormValues = z.infer<typeof doctorSlotFormSchema>;

export const generateDoctorSlotsFormSchema = z
    .object({
        doctor_id: z.string().min(1, 'Doctor is required.'),
        from_date: z.string().min(1, 'From date is required.'),
        to_date: z.string().min(1, 'To date is required.'),
    })
    .refine((data) => data.to_date >= data.from_date, {
        message: 'End date must be on or after start date.',
        path: ['to_date'],
    });

export type GenerateDoctorSlotsFormValues = z.infer<
    typeof generateDoctorSlotsFormSchema
>;
