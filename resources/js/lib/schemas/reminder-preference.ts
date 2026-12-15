import { z } from 'zod';

export const reminderPreferenceFormSchema = z.object({
    patient_id: z.string().min(1, 'Patient is required.'),
    medicine_sms: z.boolean(),
    visit_sms: z.boolean(),
    followup_sms: z.boolean(),
});

export type ReminderPreferenceFormValues = z.infer<
    typeof reminderPreferenceFormSchema
>;
