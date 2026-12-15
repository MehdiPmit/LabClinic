import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import { useZodForm } from '@/hooks/use-zod-form';
import { nowDateTimeLocalValue, toDateTimeLocalValue } from '@/lib/datetime';
import { formatDate, formatDateTime } from '@/lib/format';
import { reminderFormSchema } from '@/lib/schemas/reminder';
import { store, update } from '@/routes/reminders';
import type {
    Appointment,
    FollowUp,
    Patient,
    Reminder,
    ReminderKind,
    ReminderStatus,
    SelectOption,
} from '@/types';

export function ReminderFormDialog({
    open,
    onOpenChange,
    patients,
    appointments,
    followUps,
    kinds,
    statuses,
    reminder,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    patients: Patient[];
    appointments: Appointment[];
    followUps: FollowUp[];
    kinds: SelectOption[];
    statuses: SelectOption[];
    reminder?: Reminder;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {reminder ? t('Edit reminder') : t('New reminder')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Schedule an SMS reminder for an appointment, follow-up visit or medication.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <ReminderFormContent
                        key={reminder?.id ?? 'create'}
                        patients={patients}
                        appointments={appointments}
                        followUps={followUps}
                        kinds={kinds}
                        statuses={statuses}
                        reminder={reminder}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function ReminderFormContent({
    patients,
    appointments,
    followUps,
    kinds,
    statuses,
    reminder,
    onClose,
}: {
    patients: Patient[];
    appointments: Appointment[];
    followUps: FollowUp[];
    kinds: SelectOption[];
    statuses: SelectOption[];
    reminder?: Reminder;
    onClose: () => void;
}) {
    const { t } = useTranslation();

    const { form, errors, validate, setField } = useZodForm(
        {
            patient_id: reminder ? String(reminder.patient_id) : '',
            appointment_id: reminder?.appointment_id
                ? String(reminder.appointment_id)
                : '',
            follow_up_id: reminder?.follow_up_id
                ? String(reminder.follow_up_id)
                : '',
            kind: (reminder?.kind ?? 'appointment_visit') as ReminderKind,
            send_at: reminder
                ? toDateTimeLocalValue(reminder.send_at)
                : nowDateTimeLocalValue(),
            status: (reminder?.status ?? 'pending') as ReminderStatus,
        },
        reminderFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }

        const options = { onSuccess: onClose };
        if (reminder) {
            form.patch(update.url(reminder.id), options);
        } else {
            form.post(store.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="rem-patient">{t('Patient')}</Label>
                <Select
                    value={form.data.patient_id}
                    onValueChange={(value) => setField('patient_id', value)}
                >
                    <SelectTrigger id="rem-patient">
                        <SelectValue placeholder={t('Select patient')} />
                    </SelectTrigger>
                    <SelectContent>
                        {patients.map((patient) => (
                            <SelectItem
                                key={patient.id}
                                value={String(patient.id)}
                            >
                                {patient.name} ({patient.patient_no})
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.patient_id} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="rem-kind">{t('Kind')}</Label>
                    <Select
                        value={form.data.kind}
                        onValueChange={(value) =>
                            setField('kind', value as ReminderKind)
                        }
                    >
                        <SelectTrigger id="rem-kind">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {kinds.map((option) => (
                                <SelectItem
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.kind} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="rem-status">{t('Status')}</Label>
                    <Select
                        value={form.data.status}
                        onValueChange={(value) =>
                            setField('status', value as ReminderStatus)
                        }
                    >
                        <SelectTrigger id="rem-status">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {statuses.map((option) => (
                                <SelectItem
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.status} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="rem-send-at">{t('Send at')}</Label>
                <Input
                    id="rem-send-at"
                    type="datetime-local"
                    value={form.data.send_at}
                    onChange={(event) =>
                        setField('send_at', event.target.value)
                    }
                />
                <InputError message={errors.send_at} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="rem-appt">
                        {t('Appointment (optional)')}
                    </Label>
                    <Select
                        value={form.data.appointment_id || 'none'}
                        onValueChange={(value) =>
                            setField(
                                'appointment_id',
                                value === 'none' ? '' : value,
                            )
                        }
                    >
                        <SelectTrigger id="rem-appt">
                            <SelectValue placeholder={t('None')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">{t('None')}</SelectItem>
                            {appointments.map((appt) => (
                                <SelectItem
                                    key={appt.id}
                                    value={String(appt.id)}
                                >
                                    #{appt.id} · {appt.patient?.name ?? ''} (
                                    {formatDateTime(appt.requested_at)})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.appointment_id} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="rem-fu">{t('Follow-up (optional)')}</Label>
                    <Select
                        value={form.data.follow_up_id || 'none'}
                        onValueChange={(value) =>
                            setField(
                                'follow_up_id',
                                value === 'none' ? '' : value,
                            )
                        }
                    >
                        <SelectTrigger id="rem-fu">
                            <SelectValue placeholder={t('None')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">{t('None')}</SelectItem>
                            {followUps.map((fu) => (
                                <SelectItem key={fu.id} value={String(fu.id)}>
                                    #{fu.id} ·{' '}
                                    {fu.consultation?.appointment?.patient
                                        ?.name ?? ''}{' '}
                                    ({formatDate(fu.visit_date)})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.follow_up_id} />
                </div>
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {reminder ? t('Save changes') : t('Schedule reminder')}
                </Button>
            </DialogFooter>
        </form>
    );
}
