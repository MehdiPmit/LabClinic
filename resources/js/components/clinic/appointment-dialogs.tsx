import { router } from '@inertiajs/react';
import { Stethoscope } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import InputError from '@/components/input-error';
import { DoctorCombobox } from '@/components/clinic/doctor-combobox';
import { ClinicStatusBadge } from '@/components/clinic/status-badge';
import { Badge } from '@/components/ui/badge';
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
import { Separator } from '@/components/ui/separator';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { useZodForm } from '@/hooks/use-zod-form';
import { nowDateTimeLocalValue, toDateTimeLocalValue } from '@/lib/datetime';
import { formatCurrency, formatDateTime } from '@/lib/format';
import {
    appointmentFormSchema,
    appointmentTransitionFormSchema,
} from '@/lib/schemas/appointment';
import { store, transition, triage, update } from '@/routes/appointments';
import type {
    Appointment,
    AppointmentStatus,
    Doctor,
    DoctorSlot,
    Patient,
    SelectOption,
} from '@/types';

export function AppointmentFormDialog({
    open,
    onOpenChange,
    statuses,
    patients,
    doctors,
    availableSlots,
    appointment,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    statuses: SelectOption[];
    patients: Patient[];
    doctors: Doctor[];
    availableSlots: DoctorSlot[];
    appointment?: Appointment;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {appointment
                            ? t('Edit appointment')
                            : t('New appointment')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Schedule an appointment and optionally lock a doctor slot.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <AppointmentFormContent
                        key={appointment?.id ?? 'create'}
                        statuses={statuses}
                        patients={patients}
                        doctors={doctors}
                        availableSlots={availableSlots}
                        appointment={appointment}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function AppointmentFormContent({
    statuses,
    patients,
    doctors,
    availableSlots,
    appointment,
    onClose,
}: {
    statuses: SelectOption[];
    patients: Patient[];
    doctors: Doctor[];
    availableSlots: DoctorSlot[];
    appointment?: Appointment;
    onClose: () => void;
}) {
    const { t } = useTranslation();

    const { form, errors, validate, setField } = useZodForm(
        {
            patient_id: appointment ? String(appointment.patient_id) : '',
            doctor_id: appointment ? String(appointment.doctor_id) : '',
            slot_id: appointment?.slot_id ? String(appointment.slot_id) : '',
            status: (appointment?.status ?? 'requested') as AppointmentStatus,
            requested_at: appointment
                ? toDateTimeLocalValue(appointment.requested_at)
                : nowDateTimeLocalValue(),
            booked_fee:
                appointment?.booked_fee !== null &&
                appointment?.booked_fee !== undefined
                    ? String(appointment.booked_fee)
                    : '',
            reason: '',
        },
        appointmentFormSchema,
        t,
    );

    const doctorSlots = availableSlots.filter(
        (slot) =>
            !form.data.doctor_id ||
            String(slot.doctor_id) === form.data.doctor_id,
    );

    const slotOptions =
        appointment?.slot &&
        !doctorSlots.some((s) => s.id === appointment.slot?.id)
            ? [appointment.slot, ...doctorSlots]
            : doctorSlots;

    const handleDoctorChange = (doctorId: string) => {
        setField('doctor_id', doctorId);
        setField('slot_id', '');
        const doctor = doctors.find((d) => String(d.id) === doctorId);
        if (doctor && !appointment) {
            setField('booked_fee', String(doctor.visit_fee));
        }
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose };
        if (appointment) {
            form.patch(update.url(appointment.id), options);
        } else {
            form.post(store.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="appt-patient">{t('Patient')}</Label>
                    <Select
                        value={form.data.patient_id}
                        onValueChange={(value) => setField('patient_id', value)}
                    >
                        <SelectTrigger id="appt-patient">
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

                <div className="grid gap-2">
                    <Label htmlFor="appt-doctor">{t('Doctor')}</Label>
                    <DoctorCombobox
                        id="appt-doctor"
                        modal
                        onlyActive
                        includeDoctorId={appointment?.doctor_id}
                        doctors={doctors}
                        value={form.data.doctor_id}
                        onValueChange={handleDoctorChange}
                    />
                    <InputError message={errors.doctor_id} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="appt-slot">{t('Doctor slot')}</Label>
                <Select
                    value={form.data.slot_id || 'none'}
                    onValueChange={(value) =>
                        setField('slot_id', value === 'none' ? '' : value)
                    }
                >
                    <SelectTrigger id="appt-slot">
                        <SelectValue placeholder={t('No slot (walk-in)')} />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="none">
                            {t('No slot (walk-in)')}
                        </SelectItem>
                        {slotOptions.map((slot) => (
                            <SelectItem key={slot.id} value={String(slot.id)}>
                                {formatDateTime(slot.starts_at)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.slot_id} />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <div className="grid gap-2">
                    <Label htmlFor="appt-status">{t('Status')}</Label>
                    <Select
                        value={form.data.status}
                        onValueChange={(value) =>
                            setField('status', value as AppointmentStatus)
                        }
                    >
                        <SelectTrigger id="appt-status">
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

                <div className="grid gap-2">
                    <Label htmlFor="appt-requested">{t('Requested at')}</Label>
                    <Input
                        id="appt-requested"
                        type="datetime-local"
                        value={form.data.requested_at}
                        onChange={(event) =>
                            setField('requested_at', event.target.value)
                        }
                    />
                    <InputError message={errors.requested_at} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="appt-fee">{t('Booked fee')}</Label>
                    <Input
                        id="appt-fee"
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.data.booked_fee}
                        onChange={(event) =>
                            setField('booked_fee', event.target.value)
                        }
                        placeholder={t('Auto from doctor')}
                    />
                    <InputError message={errors.booked_fee} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="appt-reason">{t('Notes / Reason')}</Label>
                <Textarea
                    id="appt-reason"
                    value={form.data.reason}
                    onChange={(event) => setField('reason', event.target.value)}
                    rows={2}
                />
                <InputError message={errors.reason} />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {appointment ? t('Save changes') : t('Create appointment')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function AppointmentTransitionDialog({
    appointment,
    onOpenChange,
    statuses,
    availableSlots,
}: {
    appointment: Appointment | null;
    onOpenChange: (open: boolean) => void;
    statuses: SelectOption[];
    availableSlots: DoctorSlot[];
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={appointment !== null} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t('Update appointment status')}</DialogTitle>
                    <DialogDescription>
                        {appointment
                            ? `${appointment.patient?.name ?? ''} — ${appointment.doctor?.user?.name ?? ''}`
                            : ''}
                    </DialogDescription>
                </DialogHeader>
                {appointment && (
                    <TransitionFormContent
                        key={appointment.id}
                        appointment={appointment}
                        statuses={statuses}
                        availableSlots={availableSlots}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function TransitionFormContent({
    appointment,
    statuses,
    availableSlots,
    onClose,
}: {
    appointment: Appointment;
    statuses: SelectOption[];
    availableSlots: DoctorSlot[];
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { form, errors, validate, setField } = useZodForm(
        {
            status: appointment.status,
            new_slot_id: '',
            queue_no:
                appointment.queue_no !== null
                    ? String(appointment.queue_no)
                    : '',
            reason: '',
        },
        appointmentTransitionFormSchema,
        t,
    );

    const doctorSlots = availableSlots.filter(
        (slot) => slot.doctor_id === appointment.doctor_id,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        form.post(transition.url(appointment.id), { onSuccess: onClose });
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="trans-status">{t('New status')}</Label>
                <Select
                    value={form.data.status}
                    onValueChange={(value) =>
                        setField('status', value as AppointmentStatus)
                    }
                >
                    <SelectTrigger id="trans-status">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {statuses.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.status} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="trans-slot">{t('Reassign slot')}</Label>
                    <Select
                        value={form.data.new_slot_id || 'keep'}
                        onValueChange={(value) =>
                            setField(
                                'new_slot_id',
                                value === 'keep' ? '' : value,
                            )
                        }
                    >
                        <SelectTrigger id="trans-slot">
                            <SelectValue placeholder={t('Keep current slot')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="keep">
                                {t('Keep current slot')}
                            </SelectItem>
                            {doctorSlots.map((slot) => (
                                <SelectItem
                                    key={slot.id}
                                    value={String(slot.id)}
                                >
                                    {formatDateTime(slot.starts_at)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.new_slot_id} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="trans-queue">{t('Queue no.')}</Label>
                    <Input
                        id="trans-queue"
                        type="number"
                        min={1}
                        value={form.data.queue_no}
                        onChange={(event) =>
                            setField('queue_no', event.target.value)
                        }
                        placeholder={t('Auto on check-in')}
                    />
                    <InputError message={errors.queue_no} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="trans-reason">{t('Reason')}</Label>
                <Textarea
                    id="trans-reason"
                    value={form.data.reason}
                    onChange={(event) => setField('reason', event.target.value)}
                    rows={2}
                />
                <InputError message={errors.reason} />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {t('Apply status')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function AppointmentDetailsSheet({
    appointment,
    onOpenChange,
}: {
    appointment: Appointment | null;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useTranslation();

    return (
        <Sheet open={appointment !== null} onOpenChange={onOpenChange}>
            <SheetContent className="flex flex-col gap-0 overflow-y-auto sm:max-w-md">
                {appointment && (
                    <>
                        <SheetHeader>
                            <SheetTitle>
                                {appointment.patient?.name ??
                                    `#${appointment.patient_id}`}
                            </SheetTitle>
                            <SheetDescription>
                                {appointment.doctor?.user?.name ??
                                    `#${appointment.doctor_id}`}
                            </SheetDescription>
                        </SheetHeader>

                        <div className="flex-1 space-y-5 px-4 pb-6">
                            <div className="flex flex-wrap items-center gap-2">
                                <ClinicStatusBadge
                                    status={appointment.status}
                                    label={appointment.status_label}
                                />
                                {appointment.queue_no !== null && (
                                    <Badge variant="outline">
                                        {t('Queue #')}
                                        {appointment.queue_no}
                                    </Badge>
                                )}
                            </div>

                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        {t('Requested at')}
                                    </span>
                                    <span className="font-medium">
                                        {formatDateTime(
                                            appointment.requested_at,
                                        )}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        {t('Booked fee')}
                                    </span>
                                    <span className="font-medium">
                                        {formatCurrency(appointment.booked_fee)}
                                    </span>
                                </div>
                                {appointment.slot && (
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">
                                            {t('Slot')}
                                        </span>
                                        <span className="font-medium">
                                            {formatDateTime(
                                                appointment.slot.starts_at,
                                            )}
                                        </span>
                                    </div>
                                )}
                                {appointment.checked_in_at && (
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">
                                            {t('Checked in at')}
                                        </span>
                                        <span className="font-medium">
                                            {formatDateTime(
                                                appointment.checked_in_at,
                                            )}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <Separator />

                            <div className="space-y-3">
                                <h4 className="text-sm font-semibold">
                                    {t('Status history')}
                                </h4>
                                {appointment.history &&
                                appointment.history.length > 0 ? (
                                    <div className="space-y-2">
                                        {appointment.history.map((entry) => (
                                            <div
                                                key={entry.id}
                                                className="rounded-md border p-3 text-sm"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <ClinicStatusBadge
                                                        status={entry.status}
                                                        label={
                                                            entry.status_label
                                                        }
                                                    />
                                                    <span className="text-xs text-muted-foreground">
                                                        {formatDateTime(
                                                            entry.created_at,
                                                        )}
                                                    </span>
                                                </div>
                                                {entry.reason && (
                                                    <p className="mt-1.5 text-muted-foreground">
                                                        {entry.reason}
                                                    </p>
                                                )}
                                                {entry.changer && (
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        {t('By :name', {
                                                            name: entry.changer
                                                                .name,
                                                        })}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        {t('No history recorded.')}
                                    </p>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}

export function AppointmentTriageDialog({
    appointment,
    onOpenChange,
}: {
    appointment: Appointment | null;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useTranslation();
    const [symptoms, setSymptoms] = useState('');
    const [observations, setObservations] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (appointment) {
            setSymptoms(appointment.consultation?.symptoms ?? '');
            setObservations(appointment.consultation?.observations ?? '');
            setErrors({});
        }
    }, [appointment]);

    const submitTriage = (sendToDoctor: boolean) => {
        if (!appointment) {
            return;
        }
        setSubmitting(true);
        setErrors({});

        router.post(
            triage.url(appointment.id),
            {
                symptoms,
                observations,
                send_to_doctor: sendToDoctor,
            },
            {
                preserveScroll: true,
                onSuccess: () => onOpenChange(false),
                onError: (err) => setErrors(err),
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <Dialog open={appointment !== null} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Stethoscope className="size-4 text-primary" />
                        {t('Pre-Visit Triage & Vitals')}
                    </DialogTitle>
                    <DialogDescription>
                        {appointment?.patient?.name ??
                            `#${appointment?.patient_id ?? ''}`}
                        {appointment?.queue_no !== null &&
                        appointment?.queue_no !== undefined
                            ? ` · #${appointment.queue_no}`
                            : ''}
                        {appointment?.doctor?.user?.name
                            ? ` · ${appointment.doctor.user.name}`
                            : ''}
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4">
                    <div className="grid gap-1.5">
                        <Label htmlFor="triage-symptoms">{t('Symptoms')}</Label>
                        <Textarea
                            id="triage-symptoms"
                            rows={3}
                            value={symptoms}
                            onChange={(event) =>
                                setSymptoms(event.target.value)
                            }
                            placeholder={t('Patient chief complaints…')}
                        />
                        <InputError message={errors.symptoms} />
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="triage-observations">
                            {t('Clinical Observations & Vitals')}
                        </Label>
                        <Textarea
                            id="triage-observations"
                            rows={3}
                            value={observations}
                            onChange={(event) =>
                                setObservations(event.target.value)
                            }
                            placeholder={t('BP, Temp, SpO2, exam notes…')}
                        />
                        <InputError message={errors.observations} />
                    </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={submitting}
                        onClick={() => submitTriage(false)}
                    >
                        {submitting && <Spinner className="mr-2" />}
                        {t('Save Draft')}
                    </Button>
                    <Button
                        type="button"
                        disabled={submitting}
                        onClick={() => submitTriage(true)}
                    >
                        {submitting && <Spinner className="mr-2" />}
                        {t('Save & Send to Doctor Room')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
