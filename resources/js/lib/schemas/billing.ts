import { z } from 'zod';

export const serviceStatusSchema = z.enum(['active', 'inactive']);
export const billStatusSchema = z.enum([
    'draft',
    'issued',
    'partial',
    'paid',
    'cancelled',
]);
export const paymentMethodSchema = z.enum([
    'cash',
    'card',
    'bank_transfer',
    'mobile_banking',
    'other',
]);

export const serviceFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, 'Name is required.')
        .max(255, 'Name must be 255 characters or fewer.'),
    price: z
        .string()
        .trim()
        .min(1, 'Price is required.')
        .refine(
            (value) => !Number.isNaN(Number(value)) && Number(value) >= 0,
            'Price must be a valid non-negative amount.',
        ),
    status: serviceStatusSchema,
});

export type ServiceFormValues = z.infer<typeof serviceFormSchema>;

export const billItemFormSchema = z.object({
    service_id: z.string(),
    appointment_id: z.string(),
    room_booking_id: z.string(),
    description: z.string().trim().min(1, 'Description is required.').max(255),
    quantity: z
        .string()
        .trim()
        .refine(
            (value) => !Number.isNaN(Number(value)) && Number(value) > 0,
            'Quantity must be greater than zero.',
        ),
    unit_price: z
        .string()
        .trim()
        .refine(
            (value) => !Number.isNaN(Number(value)) && Number(value) >= 0,
            'Unit price must be a valid non-negative amount.',
        ),
});

export const billFormSchema = z.object({
    patient_id: z.string().min(1, 'Patient is required.'),
    bill_no: z.string().trim().max(255),
    status: billStatusSchema,
    issued_at: z.string().min(1, 'Issued time is required.'),
    discount: z
        .string()
        .trim()
        .refine(
            (value) => !Number.isNaN(Number(value)) && Number(value) >= 0,
            'Discount must be a valid non-negative amount.',
        ),
    cancel_reason: z.string(),
    items: z
        .array(billItemFormSchema)
        .min(1, 'At least one bill item is required.'),
});

export type BillFormValues = z.infer<typeof billFormSchema>;

export const cancelBillFormSchema = z.object({
    cancel_reason: z
        .string()
        .trim()
        .min(1, 'Cancellation reason is required.')
        .max(1000),
});

export type CancelBillFormValues = z.infer<typeof cancelBillFormSchema>;

export const paymentFormSchema = z.object({
    bill_id: z.string().min(1, 'Bill is required.'),
    receipt_no: z.string().trim().max(255),
    amount: z
        .string()
        .trim()
        .refine(
            (value) => !Number.isNaN(Number(value)) && Number(value) > 0,
            'Payment amount must be greater than zero.',
        ),
    method: paymentMethodSchema,
    reference: z.string().trim().max(255),
    paid_at: z.string().min(1, 'Payment date & time is required.'),
});

export type PaymentFormValues = z.infer<typeof paymentFormSchema>;

export const refundFormSchema = z.object({
    payment_id: z.string().min(1, 'Payment is required.'),
    amount: z
        .string()
        .trim()
        .refine(
            (value) => !Number.isNaN(Number(value)) && Number(value) > 0,
            'Refund amount must be greater than zero.',
        ),
    reason: z.string().trim().min(1, 'Refund reason is required.'),
    reference: z.string().trim().max(255),
    refunded_at: z.string().min(1, 'Refund date & time is required.'),
});

export type RefundFormValues = z.infer<typeof refundFormSchema>;
