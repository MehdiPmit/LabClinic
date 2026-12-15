import {
    ChevronDown,
    Download,
    ExternalLink,
    Plus,
    Trash2,
} from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import { Combobox, type ComboboxOption } from '@/components/app/combobox';
import InputError from '@/components/input-error';
import { ClinicStatusBadge } from '@/components/clinic/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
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
import {
    nowDateTimeLocalValue,
    toDateInputValue,
    toDateTimeLocalValue,
    todayDateInputValue,
} from '@/lib/datetime';
import { formatCurrency, formatDateTime } from '@/lib/format';
import {
    consultationFormSchema,
    followUpFormSchema,
    medicineFormSchema,
    patientReportFormSchema,
    prescriptionFormSchema,
} from '@/lib/schemas/clinical';
import {
    store as storeConsultation,
    update as updateConsultation,
} from '@/routes/consultations';
import {
    store as storeFollowUp,
    update as updateFollowUp,
} from '@/routes/follow-ups';
import {
    store as storeMedicine,
    update as updateMedicine,
} from '@/routes/medicines';
import {
    store as storeReport,
    update as updateReport,
} from '@/routes/patient-reports';
import {
    pdf as prescriptionPdf,
    store as storePrescription,
    update as updatePrescription,
} from '@/routes/prescriptions';
import type {
    Appointment,
    Consultation,
    FollowUp,
    FollowUpStatus,
    Medicine,
    MedicineStatus,
    Patient,
    PatientReport,
    Prescription,
    PrescriptionItem,
    PrescriptionStatus,
    SelectOption,
} from '@/types';

function appointmentLabel(appointment: Appointment): string {
    const patient = appointment.patient?.name ?? `#${appointment.patient_id}`;
    const doctor =
        appointment.doctor?.user?.name ?? `#${appointment.doctor_id}`;

    return `${patient} — ${doctor} (${formatDateTime(appointment.requested_at)})`;
}

function consultationLabel(consultation: Consultation): string {
    if (consultation.appointment) {
        return appointmentLabel(consultation.appointment);
    }

    return `#${consultation.id}`;
}

export function ConsultationFormDialog({
    open,
    onOpenChange,
    appointments,
    consultation,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    appointments: Appointment[];
    consultation?: Consultation;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>
                        {consultation
                            ? t('Edit consultation')
                            : t('New consultation')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Document clinical findings, diagnosis and treatment notes.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <ConsultationFormContent
                        key={consultation?.id ?? 'create'}
                        appointments={appointments}
                        consultation={consultation}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function ConsultationFormContent({
    appointments,
    consultation,
    onClose,
}: {
    appointments: Appointment[];
    consultation?: Consultation;
    onClose: () => void;
}) {
    const { t } = useTranslation();

    const existingFollowUp =
        consultation?.follow_ups?.find((item) => item.status === 'pending') ??
        consultation?.follow_ups?.[0];

    const { form, errors, validate, setField } = useZodForm(
        {
            appointment_id: consultation
                ? String(consultation.appointment_id)
                : '',
            symptoms: consultation?.symptoms ?? '',
            observations: consultation?.observations ?? '',
            diagnosis: consultation?.diagnosis ?? '',
            treatment_notes: consultation?.treatment_notes ?? '',
            complete: Boolean(consultation?.completed_at),
            follow_up_date: existingFollowUp
                ? toDateInputValue(existingFollowUp.visit_date)
                : '',
            follow_up_notes: existingFollowUp?.notes ?? '',
        },
        consultationFormSchema,
        t,
    );

    const optionsList =
        consultation?.appointment &&
        !appointments.some((a) => a.id === consultation.appointment_id)
            ? [consultation.appointment, ...appointments]
            : appointments;

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose };
        if (consultation) {
            form.patch(updateConsultation.url(consultation.id), options);
        } else {
            form.post(storeConsultation.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="cons-appt">{t('Appointment')}</Label>
                <Select
                    value={form.data.appointment_id}
                    onValueChange={(value) => setField('appointment_id', value)}
                >
                    <SelectTrigger id="cons-appt">
                        <SelectValue placeholder={t('Select appointment')} />
                    </SelectTrigger>
                    <SelectContent>
                        {optionsList.map((appointment) => (
                            <SelectItem
                                key={appointment.id}
                                value={String(appointment.id)}
                            >
                                {appointmentLabel(appointment)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.appointment_id} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="cons-symptoms">{t('Symptoms')}</Label>
                    <Textarea
                        id="cons-symptoms"
                        value={form.data.symptoms}
                        onChange={(event) =>
                            setField('symptoms', event.target.value)
                        }
                        rows={3}
                    />
                    <InputError message={errors.symptoms} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="cons-observations">
                        {t('Observations')}
                    </Label>
                    <Textarea
                        id="cons-observations"
                        value={form.data.observations}
                        onChange={(event) =>
                            setField('observations', event.target.value)
                        }
                        rows={3}
                    />
                    <InputError message={errors.observations} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="cons-diagnosis">{t('Diagnosis')}</Label>
                <Textarea
                    id="cons-diagnosis"
                    value={form.data.diagnosis}
                    onChange={(event) =>
                        setField('diagnosis', event.target.value)
                    }
                    rows={2}
                />
                <InputError message={errors.diagnosis} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="cons-treatment">{t('Treatment notes')}</Label>
                <Textarea
                    id="cons-treatment"
                    value={form.data.treatment_notes}
                    onChange={(event) =>
                        setField('treatment_notes', event.target.value)
                    }
                    rows={3}
                />
                <InputError message={errors.treatment_notes} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="cons-fu-date">
                        {t('Follow-up date (optional)')}
                    </Label>
                    <Input
                        id="cons-fu-date"
                        type="date"
                        value={form.data.follow_up_date}
                        onChange={(event) =>
                            setField('follow_up_date', event.target.value)
                        }
                    />
                    <InputError message={errors.follow_up_date} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="cons-fu-notes">
                        {t('Follow-up notes')}
                    </Label>
                    <Input
                        id="cons-fu-notes"
                        value={form.data.follow_up_notes}
                        onChange={(event) =>
                            setField('follow_up_notes', event.target.value)
                        }
                        placeholder={t('Optional revisit instructions…')}
                    />
                    <InputError message={errors.follow_up_notes} />
                </div>
            </div>

            <div className="flex items-center gap-2">
                <Checkbox
                    id="cons-complete"
                    checked={form.data.complete}
                    onCheckedChange={(checked) =>
                        setField('complete', checked === true)
                    }
                />
                <Label htmlFor="cons-complete">
                    {t('Mark consultation & appointment completed')}
                </Label>
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {consultation ? t('Save changes') : t('Save consultation')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function MedicineFormDialog({
    open,
    onOpenChange,
    statuses,
    medicine,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    statuses: SelectOption[];
    medicine?: Medicine;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {medicine ? t('Edit medicine') : t('New medicine')}
                    </DialogTitle>
                    <DialogDescription>
                        {t('Maintain clinic medicine catalog entries.')}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <MedicineFormContent
                        key={medicine?.id ?? 'create'}
                        statuses={statuses}
                        medicine={medicine}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function MedicineFormContent({
    statuses,
    medicine,
    onClose,
}: {
    statuses: SelectOption[];
    medicine?: Medicine;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { form, errors, validate, setField } = useZodForm(
        {
            name: medicine?.name ?? '',
            mrp_price:
                medicine?.mrp_price !== undefined
                    ? String(medicine.mrp_price)
                    : '0',
            pack_size:
                medicine?.pack_size !== undefined
                    ? String(medicine.pack_size)
                    : '1',
            piece_price:
                medicine?.piece_price !== undefined
                    ? String(medicine.piece_price)
                    : '0',
            information_url: medicine?.information_url ?? '',
            status: (medicine?.status ?? 'active') as MedicineStatus,
        },
        medicineFormSchema,
        t,
    );

    const recalculatePiecePrice = (
        nextBoxPrice: string,
        nextPackSize: string,
    ) => {
        const box = Number(nextBoxPrice);
        const pack = Number(nextPackSize);
        if (!Number.isNaN(box) && !Number.isNaN(pack) && pack >= 1) {
            setField('piece_price', (box / pack).toFixed(2));
        }
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose };
        if (medicine) {
            form.patch(updateMedicine.url(medicine.id), options);
        } else {
            form.post(storeMedicine.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="med-name">{t('Name')}</Label>
                <Input
                    id="med-name"
                    value={form.data.name}
                    onChange={(event) => setField('name', event.target.value)}
                    autoFocus
                    required
                />
                <InputError message={errors.name} />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
                <div className="grid gap-2">
                    <Label htmlFor="med-mrp">{t('Box price (MRP)')}</Label>
                    <Input
                        id="med-mrp"
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.data.mrp_price}
                        onChange={(event) => {
                            const next = event.target.value;
                            setField('mrp_price', next);
                            recalculatePiecePrice(next, form.data.pack_size);
                        }}
                        placeholder="0.00"
                    />
                    <InputError message={errors.mrp_price} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="med-pack">{t('Pieces / box')}</Label>
                    <Input
                        id="med-pack"
                        type="number"
                        min="1"
                        step="1"
                        value={form.data.pack_size}
                        onChange={(event) => {
                            const next = event.target.value;
                            setField('pack_size', next);
                            recalculatePiecePrice(form.data.mrp_price, next);
                        }}
                        placeholder="30"
                    />
                    <InputError message={errors.pack_size} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="med-piece">{t('Per-piece price')}</Label>
                    <Input
                        id="med-piece"
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.data.piece_price}
                        onChange={(event) =>
                            setField('piece_price', event.target.value)
                        }
                        placeholder="0.00"
                    />
                    <InputError message={errors.piece_price} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="med-url">{t('Information URL')}</Label>
                <Input
                    id="med-url"
                    type="url"
                    value={form.data.information_url}
                    onChange={(event) =>
                        setField('information_url', event.target.value)
                    }
                    placeholder="https://..."
                />
                <InputError message={errors.information_url} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="med-status">{t('Status')}</Label>
                <Select
                    value={form.data.status}
                    onValueChange={(value) =>
                        setField('status', value as MedicineStatus)
                    }
                >
                    <SelectTrigger id="med-status">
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

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {medicine ? t('Save changes') : t('Create medicine')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function PrescriptionFormDialog({
    open,
    onOpenChange,
    statuses,
    consultations,
    medicines,
    prescription,
    defaultConsultationId,
    prefillItems,
    redirectTo,
    doctorId,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    statuses: SelectOption[];
    consultations: Consultation[];
    medicines: Medicine[];
    prescription?: Prescription;
    defaultConsultationId?: number | null;
    prefillItems?: PrescriptionItem[];
    redirectTo?: 'consultations';
    doctorId?: number | null;
}) {
    const { t } = useTranslation();
    const prefillKey = prefillItems?.map((item) => item.id).join(',') ?? '';

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        {prescription
                            ? t('Edit prescription')
                            : t('New prescription')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Issue a prescription with prescribed medications and dosage instructions.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <PrescriptionFormContent
                        key={`${prescription?.id ?? 'create'}-${defaultConsultationId ?? ''}-${prefillKey}`}
                        statuses={statuses}
                        consultations={consultations}
                        medicines={medicines}
                        prescription={prescription}
                        defaultConsultationId={defaultConsultationId}
                        prefillItems={prefillItems}
                        redirectTo={redirectTo}
                        doctorId={doctorId}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function emptyPrescriptionItem() {
    return {
        medicine_id: '',
        medicine_name: '',
        dose: '',
        frequency: '',
        duration: '',
        instructions: '',
        information_url: '',
    };
}

function mapPrescriptionItemsToForm(items?: PrescriptionItem[]) {
    if (!items || items.length === 0) {
        return [emptyPrescriptionItem()];
    }

    return items.map((item) => ({
        medicine_id: item.medicine_id ? String(item.medicine_id) : '',
        medicine_name: item.medicine_name,
        dose: item.dose,
        frequency: item.frequency,
        duration: item.duration,
        instructions: item.instructions ?? '',
        information_url: item.information_url ?? '',
    }));
}

function PrescriptionFormContent({
    statuses,
    consultations,
    medicines,
    prescription,
    defaultConsultationId,
    prefillItems,
    redirectTo,
    doctorId,
    onClose,
}: {
    statuses: SelectOption[];
    consultations: Consultation[];
    medicines: Medicine[];
    prescription?: Prescription;
    defaultConsultationId?: number | null;
    prefillItems?: PrescriptionItem[];
    redirectTo?: 'consultations';
    doctorId?: number | null;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const isRoomMode = Boolean(
        defaultConsultationId && redirectTo === 'consultations',
    );
    const [metaOpen, setMetaOpen] = useState(!isRoomMode);

    const medicineOptions = useMemo<ComboboxOption[]>(() => {
        const catalogOptions: ComboboxOption[] = medicines
            .filter((med) => med.status === 'active')
            .map((med) => ({
                value: String(med.id),
                label: med.name,
            }));

        return [
            {
                value: 'custom',
                label: t('Custom / unlisted'),
            },
            ...catalogOptions,
        ];
    }, [medicines, t]);

    const consultationOptions = useMemo<ComboboxOption[]>(
        () =>
            consultations.map((c) => ({
                value: String(c.id),
                label: consultationLabel(c),
                description: c.diagnosis ?? undefined,
            })),
        [consultations],
    );

    const { form, errors, validate, setField } = useZodForm(
        {
            consultation_id: prescription
                ? String(prescription.consultation_id)
                : defaultConsultationId
                  ? String(defaultConsultationId)
                  : '',
            prescription_no: prescription?.prescription_no ?? '',
            issued_at: prescription
                ? toDateTimeLocalValue(prescription.issued_at)
                : nowDateTimeLocalValue(),
            status: (prescription?.status ?? 'issued') as PrescriptionStatus,
            shared_at: prescription?.shared_at
                ? toDateTimeLocalValue(prescription.shared_at)
                : '',
            items: prescription?.items?.length
                ? mapPrescriptionItemsToForm(prescription.items)
                : mapPrescriptionItemsToForm(prefillItems),
        },
        prescriptionFormSchema,
        t,
    );

    const updateItem = (
        index: number,
        patch: Partial<(typeof form.data.items)[number]>,
    ) => {
        const next = form.data.items.map((item, idx) =>
            idx === index ? { ...item, ...patch } : item,
        );
        setField('items', next);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        if (redirectTo) {
            form.transform((data) => ({
                ...data,
                redirect_to: redirectTo,
                ...(doctorId ? { doctor_id: doctorId } : {}),
            }));
        }
        const options = {
            preserveState: Boolean(redirectTo),
            preserveScroll: true,
            onSuccess: onClose,
        };
        if (prescription) {
            form.patch(updatePrescription.url(prescription.id), options);
        } else {
            form.post(storePrescription.url(), options);
        }
    };

    const selectedConsultation = useMemo(
        () =>
            consultations.find(
                (c) => String(c.id) === form.data.consultation_id,
            ) ?? null,
        [consultations, form.data.consultation_id],
    );

    const frequencyPresets = ['1+0+1', '1+1+1', '1+0+0', '0+0+1', 'SOS'];
    const durationPresets = [
        '3 days',
        '5 days',
        '7 days',
        '14 days',
        '1 month',
    ];
    const instructionPresets = [
        'After meals',
        'Before meals',
        'With water',
        'At bedtime',
    ];

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            {isRoomMode ? (
                <Collapsible
                    open={metaOpen}
                    onOpenChange={setMetaOpen}
                    className="rounded-lg border bg-muted/30 px-3 py-2"
                >
                    <div className="flex items-center justify-between gap-2">
                        <div className="text-xs text-muted-foreground">
                            {selectedConsultation
                                ? consultationLabel(selectedConsultation)
                                : t('Active consultation')}
                            {' · '}
                            <span className="font-medium text-foreground capitalize">
                                {statuses.find(
                                    (s) => s.value === form.data.status,
                                )?.label ?? form.data.status}
                            </span>
                        </div>
                        <CollapsibleTrigger asChild>
                            <Button type="button" variant="ghost" size="sm">
                                {t('Options')}
                                <ChevronDown className="ml-1 size-3.5" />
                            </Button>
                        </CollapsibleTrigger>
                    </div>

                    <CollapsibleContent className="mt-3 space-y-3 border-t pt-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="rx-no">
                                    {t('Prescription no.')}
                                </Label>
                                <Input
                                    id="rx-no"
                                    value={form.data.prescription_no}
                                    onChange={(event) =>
                                        setField(
                                            'prescription_no',
                                            event.target.value,
                                        )
                                    }
                                    placeholder={t('Auto-generated if blank')}
                                />
                                <InputError message={errors.prescription_no} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="rx-status">{t('Status')}</Label>
                                <Select
                                    value={form.data.status}
                                    onValueChange={(value) =>
                                        setField(
                                            'status',
                                            value as PrescriptionStatus,
                                        )
                                    }
                                >
                                    <SelectTrigger id="rx-status">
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

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="rx-issued">
                                    {t('Issued at')}
                                </Label>
                                <Input
                                    id="rx-issued"
                                    type="datetime-local"
                                    value={form.data.issued_at}
                                    onChange={(event) =>
                                        setField(
                                            'issued_at',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={errors.issued_at} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="rx-shared">
                                    {t('Shared at')}
                                </Label>
                                <Input
                                    id="rx-shared"
                                    type="datetime-local"
                                    value={form.data.shared_at}
                                    onChange={(event) =>
                                        setField(
                                            'shared_at',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={errors.shared_at} />
                            </div>
                        </div>
                    </CollapsibleContent>
                </Collapsible>
            ) : (
                <>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="grid min-w-0 gap-2 sm:col-span-2">
                            <Label htmlFor="rx-cons">{t('Consultation')}</Label>
                            <Combobox
                                id="rx-cons"
                                options={consultationOptions}
                                value={form.data.consultation_id}
                                onValueChange={(value) =>
                                    setField('consultation_id', value)
                                }
                                placeholder={t('Select consultation…')}
                                searchPlaceholder={t(
                                    'Search patient or consultation…',
                                )}
                                emptyMessage={t('No consultations found.')}
                                modal
                            />
                            <InputError message={errors.consultation_id} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="rx-status">{t('Status')}</Label>
                            <Select
                                value={form.data.status}
                                onValueChange={(value) =>
                                    setField(
                                        'status',
                                        value as PrescriptionStatus,
                                    )
                                }
                            >
                                <SelectTrigger id="rx-status">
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

                    <Collapsible
                        open={metaOpen}
                        onOpenChange={setMetaOpen}
                        className="rounded-lg border bg-muted/30 px-3 py-2"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-muted-foreground">
                                {t('Prescription no., issued & shared dates')}
                            </span>
                            <CollapsibleTrigger asChild>
                                <Button type="button" variant="ghost" size="sm">
                                    {t('Options')}
                                    <ChevronDown className="ml-1 size-3.5" />
                                </Button>
                            </CollapsibleTrigger>
                        </div>

                        <CollapsibleContent className="mt-3 grid gap-3 border-t pt-3 sm:grid-cols-3">
                            <div className="grid gap-1.5">
                                <Label htmlFor="rx-no">
                                    {t('Prescription no.')}
                                </Label>
                                <Input
                                    id="rx-no"
                                    value={form.data.prescription_no}
                                    onChange={(event) =>
                                        setField(
                                            'prescription_no',
                                            event.target.value,
                                        )
                                    }
                                    placeholder={t('Auto-generated if blank')}
                                />
                                <InputError message={errors.prescription_no} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="rx-issued">
                                    {t('Issued at')}
                                </Label>
                                <Input
                                    id="rx-issued"
                                    type="datetime-local"
                                    value={form.data.issued_at}
                                    onChange={(event) =>
                                        setField(
                                            'issued_at',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={errors.issued_at} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="rx-shared">
                                    {t('Shared at')}
                                </Label>
                                <Input
                                    id="rx-shared"
                                    type="datetime-local"
                                    value={form.data.shared_at}
                                    onChange={(event) =>
                                        setField(
                                            'shared_at',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={errors.shared_at} />
                            </div>
                        </CollapsibleContent>
                    </Collapsible>
                </>
            )}

            <Separator />

            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <Label>{t('Prescription items')}</Label>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                            setField('items', [
                                ...form.data.items,
                                emptyPrescriptionItem(),
                            ])
                        }
                    >
                        <Plus className="mr-1 size-4" />
                        {t('Add item')}
                    </Button>
                </div>

                <InputError message={errors.items} />

                {form.data.items.map((item, idx) => (
                    <div key={idx} className="space-y-3 rounded-lg border p-3">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-muted-foreground">
                                #{idx + 1}
                            </span>
                            {form.data.items.length > 1 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() =>
                                        setField(
                                            'items',
                                            form.data.items.filter(
                                                (_, i) => i !== idx,
                                            ),
                                        )
                                    }
                                    aria-label={t('Remove item')}
                                >
                                    <Trash2 className="size-4 text-destructive" />
                                </Button>
                            )}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="grid min-w-0 gap-1">
                                <Label>{t('Catalog medicine')}</Label>
                                <Combobox
                                    options={medicineOptions}
                                    value={item.medicine_id || 'custom'}
                                    onValueChange={(value) => {
                                        if (value === 'custom' || !value) {
                                            updateItem(idx, {
                                                medicine_id: '',
                                            });
                                            return;
                                        }
                                        const med = medicines.find(
                                            (m) => String(m.id) === value,
                                        );
                                        updateItem(idx, {
                                            medicine_id: value,
                                            medicine_name:
                                                med?.name ?? item.medicine_name,
                                            information_url:
                                                med?.information_url ??
                                                item.information_url,
                                        });
                                    }}
                                    placeholder={t('Select medicine…')}
                                    searchPlaceholder={t('Search medicines…')}
                                    emptyMessage={t('No medicines found.')}
                                    modal
                                />
                            </div>

                            <div className="grid gap-1">
                                <Label>{t('Medicine name')}</Label>
                                <Input
                                    value={item.medicine_name}
                                    onChange={(event) =>
                                        updateItem(idx, {
                                            medicine_name: event.target.value,
                                        })
                                    }
                                    placeholder={t('e.g. Paracetamol 500mg')}
                                />
                                <InputError
                                    message={
                                        errors[`items.${idx}.medicine_name`]
                                    }
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="grid gap-1">
                                <Label>{t('Dose')}</Label>
                                <Input
                                    value={item.dose}
                                    onChange={(event) =>
                                        updateItem(idx, {
                                            dose: event.target.value,
                                        })
                                    }
                                    placeholder={t('1 tablet')}
                                />
                                <InputError
                                    message={errors[`items.${idx}.dose`]}
                                />
                            </div>

                            <div className="grid gap-1">
                                <Label>{t('Frequency')}</Label>
                                <Input
                                    value={item.frequency}
                                    onChange={(event) =>
                                        updateItem(idx, {
                                            frequency: event.target.value,
                                        })
                                    }
                                    placeholder={t('1+0+1')}
                                />
                                <div className="flex flex-wrap gap-1 pt-0.5">
                                    {frequencyPresets.map((preset) => (
                                        <button
                                            key={preset}
                                            type="button"
                                            onClick={() =>
                                                updateItem(idx, {
                                                    frequency: preset,
                                                })
                                            }
                                            className="rounded border bg-muted/50 px-1.5 py-0.5 text-[10px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                        >
                                            {preset}
                                        </button>
                                    ))}
                                </div>
                                <InputError
                                    message={errors[`items.${idx}.frequency`]}
                                />
                            </div>

                            <div className="grid gap-1">
                                <Label>{t('Duration')}</Label>
                                <Input
                                    value={item.duration}
                                    onChange={(event) =>
                                        updateItem(idx, {
                                            duration: event.target.value,
                                        })
                                    }
                                    placeholder={t('7 days')}
                                />
                                <div className="flex flex-wrap gap-1 pt-0.5">
                                    {durationPresets.map((preset) => (
                                        <button
                                            key={preset}
                                            type="button"
                                            onClick={() =>
                                                updateItem(idx, {
                                                    duration: preset,
                                                })
                                            }
                                            className="rounded border bg-muted/50 px-1.5 py-0.5 text-[10px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                        >
                                            {t(preset)}
                                        </button>
                                    ))}
                                </div>
                                <InputError
                                    message={errors[`items.${idx}.duration`]}
                                />
                            </div>
                        </div>

                        <div className="grid gap-1">
                            <Label>{t('Instructions')}</Label>
                            <Input
                                value={item.instructions}
                                onChange={(event) =>
                                    updateItem(idx, {
                                        instructions: event.target.value,
                                    })
                                }
                                placeholder={t('After meals')}
                            />
                            <div className="flex flex-wrap gap-1 pt-0.5">
                                {instructionPresets.map((preset) => (
                                    <button
                                        key={preset}
                                        type="button"
                                        onClick={() =>
                                            updateItem(idx, {
                                                instructions: t(preset),
                                            })
                                        }
                                        className="rounded border bg-muted/50 px-1.5 py-0.5 text-[10px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                    >
                                        {t(preset)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {prescription
                        ? t('Save changes')
                        : t('Create prescription')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function PrescriptionDetailsSheet({
    prescription,
    onOpenChange,
}: {
    prescription: Prescription | null;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useTranslation();

    return (
        <Sheet open={prescription !== null} onOpenChange={onOpenChange}>
            <SheetContent className="flex flex-col gap-0 overflow-y-auto sm:max-w-md">
                {prescription && (
                    <>
                        <SheetHeader>
                            <SheetTitle>
                                {prescription.prescription_no}
                            </SheetTitle>
                            <SheetDescription>
                                {prescription.consultation?.appointment?.patient
                                    ?.name ?? ''}
                            </SheetDescription>
                        </SheetHeader>

                        <div className="flex-1 space-y-4 px-4 pb-6">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap gap-2">
                                    <ClinicStatusBadge
                                        status={prescription.status}
                                        label={prescription.status_label}
                                    />
                                    <Badge variant="outline">
                                        {formatDateTime(prescription.issued_at)}
                                    </Badge>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Button variant="outline" size="sm" asChild>
                                        <a
                                            href={prescriptionPdf.url(
                                                prescription.id,
                                            )}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <ExternalLink className="mr-1.5 size-3.5" />
                                            {t('Preview PDF')}
                                        </a>
                                    </Button>
                                    <Button size="sm" asChild>
                                        <a
                                            href={prescriptionPdf.url(
                                                prescription.id,
                                                { query: { download: 1 } },
                                            )}
                                        >
                                            <Download className="mr-1.5 size-3.5" />
                                            {t('Download PDF')}
                                        </a>
                                    </Button>
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-3">
                                <h4 className="text-sm font-semibold">
                                    {t('Prescribed items')}
                                </h4>
                                {(prescription.items ?? []).map((item) => (
                                    <div
                                        key={item.id}
                                        className="rounded-md border p-3 text-sm"
                                    >
                                        <p className="font-medium">
                                            {item.medicine_name}
                                        </p>
                                        <p className="text-muted-foreground">
                                            {item.dose} · {item.frequency} ·{' '}
                                            {item.duration}
                                        </p>
                                        {item.instructions && (
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {item.instructions}
                                            </p>
                                        )}
                                        {(item.medication_schedules ?? [])
                                            .length > 0 && (
                                            <div className="mt-2 flex flex-wrap gap-1.5">
                                                {(
                                                    item.medication_schedules ??
                                                    []
                                                ).map((schedule) => (
                                                    <Badge
                                                        key={schedule.id}
                                                        variant="secondary"
                                                        className="text-xs"
                                                    >
                                                        {schedule.status_label ??
                                                            schedule.status}
                                                        :{' '}
                                                        {(schedule.times ?? [])
                                                            .map((mt) =>
                                                                mt.taking_time.slice(
                                                                    0,
                                                                    5,
                                                                ),
                                                            )
                                                            .join(', ')}
                                                    </Badge>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}

export function PatientReportFormDialog({
    open,
    onOpenChange,
    patients,
    consultations,
    report,
    defaultPatientId,
    defaultConsultationId,
    redirectTo,
    doctorId,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    patients: Patient[];
    consultations: Consultation[];
    report?: PatientReport;
    defaultPatientId?: number | null;
    defaultConsultationId?: number | null;
    redirectTo?: 'consultations';
    doctorId?: number | null;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {report ? t('Edit patient report') : t('Upload report')}
                    </DialogTitle>
                    <DialogDescription>
                        {t('Attach diagnostic or lab reports for a patient.')}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <PatientReportFormContent
                        key={`${report?.id ?? 'create'}-${defaultPatientId ?? ''}-${defaultConsultationId ?? ''}`}
                        patients={patients}
                        consultations={consultations}
                        report={report}
                        defaultPatientId={defaultPatientId}
                        defaultConsultationId={defaultConsultationId}
                        redirectTo={redirectTo}
                        doctorId={doctorId}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function PatientReportFormContent({
    patients,
    consultations,
    report,
    defaultPatientId,
    defaultConsultationId,
    redirectTo,
    doctorId,
    onClose,
}: {
    patients: Patient[];
    consultations: Consultation[];
    report?: PatientReport;
    defaultPatientId?: number | null;
    defaultConsultationId?: number | null;
    redirectTo?: 'consultations';
    doctorId?: number | null;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const [fileError, setFileError] = useState<string | undefined>(undefined);
    const isRoomMode = Boolean(
        defaultPatientId &&
        defaultConsultationId &&
        redirectTo === 'consultations',
    );
    const [optionsOpen, setOptionsOpen] = useState(!isRoomMode);

    const patientOptions = useMemo<ComboboxOption[]>(
        () =>
            patients.map((patient) => ({
                value: String(patient.id),
                label: `${patient.name} (${patient.patient_no})`,
                description: patient.phone ?? undefined,
            })),
        [patients],
    );

    const consultationOptions = useMemo<ComboboxOption[]>(
        () => [
            {
                value: 'none',
                label: t('None'),
            },
            ...consultations.map((consultation) => ({
                value: String(consultation.id),
                label: consultationLabel(consultation),
                description: consultation.diagnosis ?? undefined,
            })),
        ],
        [consultations, t],
    );

    const reportTitlePresets = [
        'CBC',
        'RBS / FBS',
        'Lipid Profile',
        'LFT',
        'Serum Creatinine',
        'Urine R/E',
        'Chest X-Ray',
        'ECG',
        'USG',
    ];

    const { form, errors, validate, setField } = useZodForm(
        {
            patient_id: report
                ? String(report.patient_id)
                : defaultPatientId
                  ? String(defaultPatientId)
                  : '',
            consultation_id: report?.consultation_id
                ? String(report.consultation_id)
                : defaultConsultationId
                  ? String(defaultConsultationId)
                  : '',
            title: report?.title ?? '',
            report_date: report
                ? toDateInputValue(report.report_date)
                : todayDateInputValue(),
            shared_at: report?.shared_at
                ? toDateTimeLocalValue(report.shared_at)
                : '',
            storage_key: report?.storage_key ?? '',
            mime_type: report?.mime_type ?? '',
            file: null as File | null,
        },
        patientReportFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        setFileError(undefined);
        if (!validate()) {
            return;
        }
        if (!report && !form.data.file && !form.data.storage_key) {
            setFileError(t('Please choose a report file to upload.'));
            return;
        }

        const extraFields = redirectTo
            ? {
                  redirect_to: redirectTo,
                  ...(doctorId ? { doctor_id: doctorId } : {}),
              }
            : {};

        if (report) {
            form.transform((data) => ({
                ...data,
                _method: 'patch',
                ...extraFields,
            }));
            form.post(updateReport.url(report.id), {
                forceFormData: true,
                preserveState: Boolean(redirectTo),
                preserveScroll: true,
                onSuccess: onClose,
            });
        } else {
            if (redirectTo) {
                form.transform((data) => ({
                    ...data,
                    ...extraFields,
                }));
            }
            form.post(storeReport.url(), {
                forceFormData: true,
                preserveState: Boolean(redirectTo),
                preserveScroll: true,
                onSuccess: onClose,
            });
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            {!isRoomMode && (
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid min-w-0 gap-2">
                        <Label htmlFor="rep-patient">{t('Patient')}</Label>
                        <Combobox
                            id="rep-patient"
                            options={patientOptions}
                            value={form.data.patient_id}
                            onValueChange={(value) =>
                                setField('patient_id', value)
                            }
                            placeholder={t('Select patient…')}
                            searchPlaceholder={t('Search patient…')}
                            emptyMessage={t('No patients found.')}
                            modal
                        />
                        <InputError message={errors.patient_id} />
                    </div>

                    <div className="grid min-w-0 gap-2">
                        <Label htmlFor="rep-cons">{t('Consultation')}</Label>
                        <Combobox
                            id="rep-cons"
                            options={consultationOptions}
                            value={form.data.consultation_id || 'none'}
                            onValueChange={(value) => {
                                const nextId = value === 'none' ? '' : value;
                                setField('consultation_id', nextId);
                                if (nextId && !form.data.patient_id) {
                                    const matched = consultations.find(
                                        (c) => String(c.id) === nextId,
                                    );
                                    if (matched?.appointment?.patient_id) {
                                        setField(
                                            'patient_id',
                                            String(
                                                matched.appointment.patient_id,
                                            ),
                                        );
                                    }
                                }
                            }}
                            placeholder={t('Optional')}
                            searchPlaceholder={t('Search consultation…')}
                            emptyMessage={t('No consultations found.')}
                            modal
                        />
                        <InputError message={errors.consultation_id} />
                    </div>
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid min-w-0 gap-2">
                    <Label htmlFor="rep-title">{t('Title')}</Label>
                    <Input
                        id="rep-title"
                        value={form.data.title}
                        onChange={(event) =>
                            setField('title', event.target.value)
                        }
                        placeholder={t('CBC Blood Panel')}
                    />
                    <InputError message={errors.title} />
                </div>

                <div className="grid min-w-0 gap-2">
                    <Label htmlFor="rep-date">{t('Report date')}</Label>
                    <Input
                        id="rep-date"
                        type="date"
                        value={form.data.report_date}
                        onChange={(event) =>
                            setField('report_date', event.target.value)
                        }
                    />
                    <InputError message={errors.report_date} />
                </div>
            </div>

            <div className="flex flex-wrap gap-1">
                {reportTitlePresets.map((preset) => (
                    <button
                        key={preset}
                        type="button"
                        onClick={() => setField('title', preset)}
                        className="rounded border bg-muted/50 px-1.5 py-0.5 text-[10px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                        {preset}
                    </button>
                ))}
            </div>

            <div className="grid gap-2">
                <Label htmlFor="rep-file">{t('Report file')}</Label>
                <Input
                    id="rep-file"
                    type="file"
                    onChange={(event) => {
                        const selected = event.target.files?.[0] ?? null;
                        setField('file', selected);
                        if (selected && !form.data.title.trim()) {
                            const baseName = selected.name.replace(
                                /\.[^/.]+$/,
                                '',
                            );
                            setField('title', baseName);
                        }
                        setFileError(undefined);
                    }}
                />
                <InputError
                    message={fileError ?? errors.file ?? errors.storage_key}
                />
            </div>

            <Collapsible
                open={optionsOpen}
                onOpenChange={setOptionsOpen}
                className="rounded-lg border bg-muted/30 px-3 py-2"
            >
                <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground">
                        {form.data.shared_at
                            ? t('Shared with patient')
                            : t('Private (optional sharing)')}
                    </span>
                    <CollapsibleTrigger asChild>
                        <Button type="button" variant="ghost" size="sm">
                            {t('Options')}
                            <ChevronDown className="ml-1 size-3.5" />
                        </Button>
                    </CollapsibleTrigger>
                </div>

                <CollapsibleContent className="mt-3 border-t pt-3">
                    <div className="grid gap-2">
                        <Label htmlFor="rep-shared">{t('Shared at')}</Label>
                        <Input
                            id="rep-shared"
                            type="datetime-local"
                            value={form.data.shared_at}
                            onChange={(event) =>
                                setField('shared_at', event.target.value)
                            }
                        />
                        <InputError message={errors.shared_at} />
                    </div>
                </CollapsibleContent>
            </Collapsible>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {report ? t('Save changes') : t('Upload report')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function FollowUpFormDialog({
    open,
    onOpenChange,
    statuses,
    consultations,
    followUp,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    statuses: SelectOption[];
    consultations: Consultation[];
    followUp?: FollowUp;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {followUp
                            ? t('Edit follow-up')
                            : t('Schedule follow-up')}
                    </DialogTitle>
                    <DialogDescription>
                        {t('Plan a follow-up visit linked to a consultation.')}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <FollowUpFormContent
                        key={followUp?.id ?? 'create'}
                        statuses={statuses}
                        consultations={consultations}
                        followUp={followUp}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function FollowUpFormContent({
    statuses,
    consultations,
    followUp,
    onClose,
}: {
    statuses: SelectOption[];
    consultations: Consultation[];
    followUp?: FollowUp;
    onClose: () => void;
}) {
    const { t } = useTranslation();

    const { form, errors, validate, setField } = useZodForm(
        {
            consultation_id: followUp ? String(followUp.consultation_id) : '',
            visit_date: followUp
                ? toDateInputValue(followUp.visit_date)
                : todayDateInputValue(),
            status: (followUp?.status ?? 'pending') as FollowUpStatus,
            notes: followUp?.notes ?? '',
        },
        followUpFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose };
        if (followUp) {
            form.patch(updateFollowUp.url(followUp.id), options);
        } else {
            form.post(storeFollowUp.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="fu-cons">{t('Consultation')}</Label>
                <Select
                    value={form.data.consultation_id}
                    onValueChange={(value) =>
                        setField('consultation_id', value)
                    }
                >
                    <SelectTrigger id="fu-cons">
                        <SelectValue placeholder={t('Select consultation')} />
                    </SelectTrigger>
                    <SelectContent>
                        {consultations.map((consultation) => (
                            <SelectItem
                                key={consultation.id}
                                value={String(consultation.id)}
                            >
                                {consultationLabel(consultation)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.consultation_id} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="fu-date">{t('Visit date')}</Label>
                    <Input
                        id="fu-date"
                        type="date"
                        value={form.data.visit_date}
                        onChange={(event) =>
                            setField('visit_date', event.target.value)
                        }
                    />
                    <InputError message={errors.visit_date} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="fu-status">{t('Status')}</Label>
                    <Select
                        value={form.data.status}
                        onValueChange={(value) =>
                            setField('status', value as FollowUpStatus)
                        }
                    >
                        <SelectTrigger id="fu-status">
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
                <Label htmlFor="fu-notes">{t('Notes')}</Label>
                <Textarea
                    id="fu-notes"
                    value={form.data.notes}
                    onChange={(event) => setField('notes', event.target.value)}
                    rows={3}
                />
                <InputError message={errors.notes} />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {followUp ? t('Save changes') : t('Schedule follow-up')}
                </Button>
            </DialogFooter>
        </form>
    );
}
