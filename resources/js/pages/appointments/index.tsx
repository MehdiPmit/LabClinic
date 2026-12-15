import { Head, router } from '@inertiajs/react';
import type { ColumnDef, SortingState } from '@tanstack/react-table';
import {
    ArrowRightLeft,
    CalendarCheck,
    CheckCircle2,
    MoreHorizontal,
    Pencil,
    Play,
    Plus,
    Printer,
    Stethoscope,
    Trash2,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTableColumnHeader } from '@/components/app/data-table/data-table-column-header';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { PageHeader } from '@/components/app/page-header';
import {
    AppointmentDetailsSheet,
    AppointmentFormDialog,
    AppointmentTransitionDialog,
    AppointmentTriageDialog,
} from '@/components/clinic/appointment-dialogs';
import { DoctorCombobox } from '@/components/clinic/doctor-combobox';
import {
    type DeskPatientState,
    PatientSelectorCard,
} from '@/components/clinic/patient-selector-card';
import {
    computeDiscountAndNet,
    type DiscountType,
    type PaymentSplitDraft,
    PaymentSplitCollector,
} from '@/components/clinic/payment-split-collector';
import { ClinicStatusBadge } from '@/components/clinic/status-badge';
import { TokenSlipDialog } from '@/components/clinic/token-slip-dialog';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useCan } from '@/hooks/use-can';
import {
    useDataTableFilters,
    type TableFilters,
} from '@/hooks/use-data-table-filters';
import { useTranslation } from '@/hooks/use-translation';
import { fromDateTimeLocalValue, nowDateTimeLocalValue } from '@/lib/datetime';
import { formatCurrency, formatDateTime, formatTime } from '@/lib/format';
import { desk, destroy, index, transition } from '@/routes/appointments';
import type {
    Appointment,
    AppointmentStatus,
    BookedSerialFlash,
    Doctor,
    DoctorSlot,
    Paginated,
    Patient,
    PaymentMethod,
    PendingFollowUpSummary,
    SelectOption,
} from '@/types';

type Filters = {
    search?: string | null;
    patient_id?: string | number | null;
    doctor_id?: string | number | null;
    status?: string | null;
    from_date?: string | null;
    to_date?: string | null;
    order_by?: string | null;
    order_direction?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    appointments: Paginated<Appointment>;
    todaySerials: Appointment[];
    pendingFollowUps: PendingFollowUpSummary[];
    suggestedPatientNo: string;
    filters: Filters;
    statuses: SelectOption[];
    paymentMethods: SelectOption[];
    patients: Patient[];
    doctors: Doctor[];
    availableSlots: DoctorSlot[];
};

export default function AppointmentsIndex({
    appointments,
    todaySerials,
    pendingFollowUps,
    suggestedPatientNo,
    filters,
    statuses,
    paymentMethods,
    patients,
    doctors,
    availableSlots,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();
    const isPatientOnly =
        !can('appointment.create') && !can('appointment.view.all');

    const [activeTab, setActiveTab] = useState<'desk' | 'all'>(() =>
        isPatientOnly ||
        filters.search ||
        filters.status ||
        filters.doctor_id ||
        Number(filters.page ?? 1) > 1
            ? 'all'
            : 'desk',
    );

    const [search, setSearch] = useState(filters.search ?? '');
    const [statusFilter, setStatusFilter] = useState(filters.status ?? 'all');
    const [doctorFilter, setDoctorFilter] = useState(
        filters.doctor_id ? String(filters.doctor_id) : 'all',
    );
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Appointment | undefined>(undefined);
    const [transitionTarget, setTransitionTarget] =
        useState<Appointment | null>(null);
    const [detailsTarget, setDetailsTarget] = useState<Appointment | null>(
        null,
    );
    const [pendingDelete, setPendingDelete] = useState<Appointment | null>(
        null,
    );

    const [slipTarget, setSlipTarget] = useState<BookedSerialFlash | null>(
        null,
    );

    useEffect(
        () =>
            router.on('flash', (event) => {
                const flash = (event as CustomEvent).detail?.flash;
                const payload = flash?.last_booked_serial as
                    | BookedSerialFlash
                    | undefined;

                if (payload?.appointment) {
                    setSlipTarget(payload);
                }
            }),
        [],
    );

    const defaultPaymentMethod =
        (paymentMethods[0]?.value as PaymentMethod | undefined) ?? 'cash';

    const [patientState, setPatientState] = useState<DeskPatientState>(() => ({
        mode: 'existing',
        patientId: filters.patient_id ? String(filters.patient_id) : '',
        patientName: '',
        patientPhone: '',
        patientAge: '',
    }));
    const [deskDoctorId, setDeskDoctorId] = useState('');
    const [deskSlotId, setDeskSlotId] = useState('');
    const [deskStatus, setDeskStatus] =
        useState<AppointmentStatus>('checked_in');
    const [deskRequestedAt, setDeskRequestedAt] = useState(() =>
        nowDateTimeLocalValue(),
    );
    const [deskFee, setDeskFee] = useState('0');
    const [deskReason, setDeskReason] = useState('');
    const [discountType, setDiscountType] = useState<DiscountType>('none');
    const [discountValue, setDiscountValue] = useState('0');
    const [collectPayment, setCollectPayment] = useState(true);
    const [paymentSplits, setPaymentSplits] = useState<PaymentSplitDraft[]>(
        () => [
            {
                method: defaultPaymentMethod,
                amount: '0.00',
                reference: '',
            },
        ],
    );
    const [deskSubmitting, setDeskSubmitting] = useState(false);
    const [deskErrors, setDeskErrors] = useState<Record<string, string>>({});
    const [serialSearch, setSerialSearch] = useState('');
    const [triageTarget, setTriageTarget] = useState<Appointment | null>(null);

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const doctorSlots = useMemo(
        () =>
            availableSlots.filter(
                (slot) =>
                    !deskDoctorId || String(slot.doctor_id) === deskDoctorId,
            ),
        [availableSlots, deskDoctorId],
    );

    const selectedDeskDoctor = useMemo(
        () => doctors.find((d) => String(d.id) === deskDoctorId) ?? null,
        [doctors, deskDoctorId],
    );

    const filteredTodaySerials = useMemo(() => {
        const q = serialSearch.trim().toLowerCase();
        if (!q) {
            return todaySerials;
        }
        return todaySerials.filter((item) => {
            const patientName = item.patient?.name?.toLowerCase() ?? '';
            const patientNo = item.patient?.patient_no?.toLowerCase() ?? '';
            const patientPhone = item.patient?.phone?.toLowerCase() ?? '';
            const doctorName = item.doctor?.user?.name?.toLowerCase() ?? '';
            const doctorDept =
                item.doctor?.department?.name?.toLowerCase() ?? '';
            const doctorReg = item.doctor?.registration_no?.toLowerCase() ?? '';
            const queueText = item.queue_no !== null ? `#${item.queue_no}` : '';

            return (
                patientName.includes(q) ||
                patientNo.includes(q) ||
                patientPhone.includes(q) ||
                doctorName.includes(q) ||
                doctorDept.includes(q) ||
                doctorReg.includes(q) ||
                queueText.includes(q)
            );
        });
    }, [serialSearch, todaySerials]);

    const handleDeskDoctorChange = (doctorId: string) => {
        setDeskDoctorId(doctorId);
        setDeskSlotId('');
        const found = doctors.find((d) => String(d.id) === doctorId);
        if (found) {
            const feeStr = String(found.visit_fee);
            setDeskFee(feeStr);
            const { netTotal } = computeDiscountAndNet(
                found.visit_fee,
                discountType,
                discountValue,
            );
            setPaymentSplits((prev) =>
                prev.length === 1
                    ? [{ ...prev[0], amount: netTotal.toFixed(2) }]
                    : prev,
            );
        }
    };

    const handleFeeOrDiscountUpdate = (
        nextFee: string,
        nextDiscountType: DiscountType,
        nextDiscountValue: string,
    ) => {
        setDeskFee(nextFee);
        setDiscountType(nextDiscountType);
        setDiscountValue(nextDiscountValue);
        const numericFee = Number(nextFee || 0);
        if (Number.isFinite(numericFee) && numericFee >= 0) {
            const { netTotal } = computeDiscountAndNet(
                numericFee,
                nextDiscountType,
                nextDiscountValue,
            );
            setPaymentSplits((prev) =>
                prev.length === 1
                    ? [{ ...prev[0], amount: netTotal.toFixed(2) }]
                    : prev,
            );
        }
    };

    const resetDeskForm = () => {
        setPatientState({
            mode: 'existing',
            patientId: '',
            patientName: '',
            patientPhone: '',
            patientAge: '',
        });
        setDeskSlotId('');
        setDeskRequestedAt(nowDateTimeLocalValue());
        setDeskReason('');
        setDiscountType('none');
        setDiscountValue('0');
        const found = doctors.find((d) => String(d.id) === deskDoctorId);
        const resetFee = found ? Number(found.visit_fee) : 0;
        setDeskFee(String(resetFee));
        setPaymentSplits([
            {
                method: defaultPaymentMethod,
                amount: resetFee.toFixed(2),
                reference: '',
            },
        ]);
        setDeskErrors({});
    };

    const submitDeskBooking = (event: FormEvent) => {
        event.preventDefault();
        setDeskErrors({});
        setDeskSubmitting(true);

        const activeSplits = collectPayment
            ? paymentSplits
                  .filter((item) => Number(item.amount || 0) > 0)
                  .map((item) => ({
                      method: item.method,
                      amount: Number(item.amount),
                      reference: item.reference || null,
                  }))
            : [];

        router.post(
            desk.url(),
            {
                patient_id:
                    patientState.mode === 'existing' && patientState.patientId
                        ? Number(patientState.patientId)
                        : null,
                patient_name:
                    patientState.mode === 'new'
                        ? patientState.patientName
                        : null,
                patient_phone:
                    patientState.mode === 'new'
                        ? patientState.patientPhone
                        : null,
                patient_age:
                    patientState.mode === 'new' && patientState.patientAge
                        ? Number(patientState.patientAge)
                        : null,
                doctor_id: deskDoctorId ? Number(deskDoctorId) : null,
                slot_id: deskSlotId ? Number(deskSlotId) : null,
                status: deskStatus,
                requested_at: deskRequestedAt
                    ? fromDateTimeLocalValue(deskRequestedAt)
                    : null,
                booked_fee: deskFee === '' ? null : Number(deskFee),
                discount_type: discountType,
                discount_value: Number(discountValue || 0),
                collect_payment: collectPayment,
                payments: activeSplits,
                reason: deskReason || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    resetDeskForm();
                },
                onError: (errors) => {
                    setDeskErrors(errors);
                },
                onFinish: () => {
                    setDeskSubmitting(false);
                },
            },
        );
    };

    const quickTransitionSerial = (
        appointment: Appointment,
        nextStatus: AppointmentStatus,
    ) => {
        router.post(
            transition.url(appointment.id),
            { status: nextStatus },
            { preserveScroll: true },
        );
    };

    const sorting: SortingState = filters.order_by
        ? [{ id: filters.order_by, desc: filters.order_direction !== 'asc' }]
        : [];

    const columns: ColumnDef<Appointment>[] = [
        {
            id: 'patient',
            header: () => t('Patient'),
            cell: ({ row }) => (
                <div className="min-w-0">
                    <p className="truncate font-medium">
                        {row.original.patient?.name ??
                            `#${row.original.patient_id}`}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                        {row.original.patient?.patient_no}
                        {row.original.patient?.phone
                            ? ` · ${row.original.patient.phone}`
                            : ''}
                    </p>
                </div>
            ),
        },
        {
            id: 'doctor',
            header: () => t('Doctor'),
            cell: ({ row }) => (
                <div>
                    <p className="font-medium">
                        {row.original.doctor?.user?.name ??
                            `#${row.original.doctor_id}`}
                    </p>
                    {row.original.doctor?.department?.name && (
                        <p className="text-xs text-muted-foreground">
                            {row.original.doctor.department.name}
                        </p>
                    )}
                </div>
            ),
        },
        {
            accessorKey: 'requested_at',
            enableSorting: true,
            header: ({ column }) => (
                <DataTableColumnHeader
                    column={column}
                    title={t('Requested at')}
                />
            ),
            cell: ({ row }) => formatDateTime(row.original.requested_at),
        },
        {
            accessorKey: 'queue_no',
            header: () => t('Queue'),
            cell: ({ row }) =>
                row.original.queue_no !== null ? (
                    <Badge variant="outline">#{row.original.queue_no}</Badge>
                ) : (
                    '—'
                ),
        },
        {
            accessorKey: 'booked_fee',
            header: () => t('Fee'),
            cell: ({ row }) => formatCurrency(row.original.booked_fee),
        },
        {
            accessorKey: 'status',
            enableSorting: true,
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={t('Status')} />
            ),
            cell: ({ row }) => (
                <ClinicStatusBadge
                    status={row.original.status}
                    label={row.original.status_label}
                />
            ),
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) => {
                const canUpdate = can('appointment.update');
                const canDelete = can('appointment.delete');

                return (
                    <div
                        className="flex justify-end gap-1"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label={t('Print Slip')}
                            onClick={() =>
                                setSlipTarget({
                                    appointment: row.original,
                                    bill: null,
                                    is_new_patient:
                                        (row.original.patient
                                            ?.appointments_count ?? 1) <= 1,
                                    resolved_follow_ups: 0,
                                })
                            }
                        >
                            <Printer className="size-4" />
                        </Button>
                        {(canUpdate || canDelete) && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label={t('Actions')}
                                    >
                                        <MoreHorizontal className="size-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    {canUpdate && (
                                        <>
                                            {(row.original.status ===
                                                'checked_in' ||
                                                row.original.status ===
                                                    'ready_for_doctor' ||
                                                row.original.status ===
                                                    'confirmed' ||
                                                row.original.status ===
                                                    'requested') && (
                                                <DropdownMenuItem
                                                    onSelect={() =>
                                                        setTriageTarget(
                                                            row.original,
                                                        )
                                                    }
                                                >
                                                    <Stethoscope className="mr-2 size-4" />
                                                    {t('Triage / Pre-Visit')}
                                                </DropdownMenuItem>
                                            )}
                                            <DropdownMenuItem
                                                onSelect={() =>
                                                    setTransitionTarget(
                                                        row.original,
                                                    )
                                                }
                                            >
                                                <ArrowRightLeft className="mr-2 size-4" />
                                                {t('Change status')}
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onSelect={() => {
                                                    setEditing(row.original);
                                                    setFormOpen(true);
                                                }}
                                            >
                                                <Pencil className="mr-2 size-4" />
                                                {t('Edit')}
                                            </DropdownMenuItem>
                                        </>
                                    )}
                                    {canDelete && (
                                        <>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                variant="destructive"
                                                onSelect={() =>
                                                    setPendingDelete(
                                                        row.original,
                                                    )
                                                }
                                            >
                                                <Trash2 className="mr-2 size-4" />
                                                {t('Delete')}
                                            </DropdownMenuItem>
                                        </>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                );
            },
        },
    ];

    const confirmDelete = () => {
        if (!pendingDelete) {
            return;
        }
        router.delete(destroy.url(pendingDelete.id), {
            preserveScroll: true,
            onFinish: () => setPendingDelete(null),
        });
    };

    const numericDeskFee = Number(deskFee || 0);
    const deskSubtotal =
        Number.isFinite(numericDeskFee) && numericDeskFee >= 0
            ? numericDeskFee
            : 0;

    return (
        <>
            <Head title={t('Appointments')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={
                        isPatientOnly
                            ? t('My Appointments')
                            : t('Appointments & Serial Desk')
                    }
                    description={
                        isPatientOnly
                            ? t(
                                  'View your scheduled and past clinic appointments.',
                              )
                            : t(
                                  'Issue walk-in or scheduled doctor serials with fee collection, token slip printing and queue check-in.',
                              )
                    }
                    actions={
                        can('appointment.create') ? (
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setEditing(undefined);
                                    setFormOpen(true);
                                }}
                            >
                                <Plus />
                                {t('Quick dialog')}
                            </Button>
                        ) : undefined
                    }
                />

                <Tabs
                    value={activeTab}
                    onValueChange={(value) =>
                        setActiveTab(value as 'desk' | 'all')
                    }
                    className="space-y-4"
                >
                    {!isPatientOnly && (
                        <TabsList>
                            <TabsTrigger value="desk">
                                {t('Serial Booking Desk')}
                            </TabsTrigger>
                            <TabsTrigger value="all">
                                {t('All Appointments')} (
                                {appointments.meta.total})
                            </TabsTrigger>
                        </TabsList>
                    )}

                    {!isPatientOnly && (
                        <TabsContent value="desk" className="space-y-4">
                            <div className="grid gap-6 lg:grid-cols-12">
                                <form
                                    onSubmit={submitDeskBooking}
                                    noValidate
                                    className="space-y-4 lg:col-span-7"
                                >
                                    <PatientSelectorCard
                                        patients={patients}
                                        value={patientState}
                                        onChange={setPatientState}
                                        suggestedPatientNo={suggestedPatientNo}
                                        pendingFollowUps={pendingFollowUps}
                                        errors={deskErrors}
                                        idPrefix="serial-patient"
                                    />

                                    <Card>
                                        <CardHeader className="pb-3">
                                            <CardTitle className="flex items-center gap-2 text-base">
                                                <Stethoscope className="size-4 text-primary" />
                                                {t('Doctor & Serial Schedule')}
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="desk-doctor">
                                                        {t('Doctor')} *
                                                    </Label>
                                                    <DoctorCombobox
                                                        id="desk-doctor"
                                                        onlyActive
                                                        doctors={doctors}
                                                        value={deskDoctorId}
                                                        onValueChange={
                                                            handleDeskDoctorChange
                                                        }
                                                    />
                                                    {selectedDeskDoctor && (
                                                        <p className="text-xs text-muted-foreground">
                                                            {[
                                                                selectedDeskDoctor
                                                                    .department
                                                                    ?.name,
                                                                selectedDeskDoctor.registration_no,
                                                                formatCurrency(
                                                                    selectedDeskDoctor.visit_fee,
                                                                ),
                                                            ]
                                                                .filter(Boolean)
                                                                .join(' · ')}
                                                        </p>
                                                    )}
                                                    <InputError
                                                        message={
                                                            deskErrors.doctor_id
                                                        }
                                                    />
                                                </div>

                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="desk-slot">
                                                        {t('Time slot')}
                                                    </Label>
                                                    <Select
                                                        value={
                                                            deskSlotId || 'none'
                                                        }
                                                        onValueChange={(
                                                            value,
                                                        ) =>
                                                            setDeskSlotId(
                                                                value === 'none'
                                                                    ? ''
                                                                    : value,
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger id="desk-slot">
                                                            <SelectValue
                                                                placeholder={t(
                                                                    'Walk-in (no slot)',
                                                                )}
                                                            />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="none">
                                                                {t(
                                                                    'Walk-in (no slot)',
                                                                )}
                                                            </SelectItem>
                                                            {doctorSlots.map(
                                                                (slot) => (
                                                                    <SelectItem
                                                                        key={
                                                                            slot.id
                                                                        }
                                                                        value={String(
                                                                            slot.id,
                                                                        )}
                                                                    >
                                                                        {formatDateTime(
                                                                            slot.starts_at,
                                                                        )}
                                                                    </SelectItem>
                                                                ),
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                    <InputError
                                                        message={
                                                            deskErrors.slot_id
                                                        }
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid gap-3 sm:grid-cols-3">
                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="desk-status">
                                                        {t('Initial status')}
                                                    </Label>
                                                    <Select
                                                        value={deskStatus}
                                                        onValueChange={(val) =>
                                                            setDeskStatus(
                                                                val as AppointmentStatus,
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger id="desk-status">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {statuses
                                                                .filter((opt) =>
                                                                    [
                                                                        'checked_in',
                                                                        'confirmed',
                                                                        'requested',
                                                                    ].includes(
                                                                        opt.value,
                                                                    ),
                                                                )
                                                                .map(
                                                                    (
                                                                        option,
                                                                    ) => (
                                                                        <SelectItem
                                                                            key={
                                                                                option.value
                                                                            }
                                                                            value={
                                                                                option.value
                                                                            }
                                                                        >
                                                                            {
                                                                                option.label
                                                                            }
                                                                        </SelectItem>
                                                                    ),
                                                                )}
                                                        </SelectContent>
                                                    </Select>
                                                    <InputError
                                                        message={
                                                            deskErrors.status
                                                        }
                                                    />
                                                </div>

                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="desk-requested">
                                                        {t('Visit date & time')}
                                                    </Label>
                                                    <Input
                                                        id="desk-requested"
                                                        type="datetime-local"
                                                        value={deskRequestedAt}
                                                        onChange={(event) =>
                                                            setDeskRequestedAt(
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                    />
                                                    <InputError
                                                        message={
                                                            deskErrors.requested_at
                                                        }
                                                    />
                                                </div>

                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="desk-fee">
                                                        {t('Consultation fee')}
                                                    </Label>
                                                    <Input
                                                        id="desk-fee"
                                                        type="number"
                                                        min={0}
                                                        step="0.01"
                                                        value={deskFee}
                                                        onChange={(event) =>
                                                            handleFeeOrDiscountUpdate(
                                                                event.target
                                                                    .value,
                                                                discountType,
                                                                discountValue,
                                                            )
                                                        }
                                                    />
                                                    <InputError
                                                        message={
                                                            deskErrors.booked_fee
                                                        }
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid gap-1.5">
                                                <Label htmlFor="desk-reason">
                                                    {t(
                                                        'Chief complaint / booking note',
                                                    )}
                                                </Label>
                                                <Textarea
                                                    id="desk-reason"
                                                    rows={2}
                                                    value={deskReason}
                                                    onChange={(event) =>
                                                        setDeskReason(
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder={t(
                                                        'Optional symptoms or counter note…',
                                                    )}
                                                />
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <PaymentSplitCollector
                                        subtotal={deskSubtotal}
                                        discountType={discountType}
                                        discountValue={discountValue}
                                        onDiscountTypeChange={(nextType) =>
                                            handleFeeOrDiscountUpdate(
                                                deskFee,
                                                nextType,
                                                discountValue,
                                            )
                                        }
                                        onDiscountValueChange={(nextVal) =>
                                            handleFeeOrDiscountUpdate(
                                                deskFee,
                                                discountType,
                                                nextVal,
                                            )
                                        }
                                        collectPayment={collectPayment}
                                        onCollectPaymentChange={
                                            setCollectPayment
                                        }
                                        collectToggleLabel={t(
                                            'Collect consultation fee & issue bill now',
                                        )}
                                        payments={paymentSplits}
                                        onPaymentsChange={setPaymentSplits}
                                        paymentMethods={paymentMethods}
                                        errors={deskErrors}
                                        idPrefix="serial-pay"
                                    />

                                    <div className="flex flex-wrap justify-end gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={resetDeskForm}
                                        >
                                            {t('Reset')}
                                        </Button>
                                        {can('appointment.create') && (
                                            <Button
                                                type="submit"
                                                disabled={deskSubmitting}
                                            >
                                                {deskSubmitting && (
                                                    <Spinner className="mr-2" />
                                                )}
                                                <Printer className="mr-1.5 size-4" />
                                                {t('Book Serial & Print Slip')}
                                            </Button>
                                        )}
                                    </div>
                                </form>

                                <Card className="h-fit lg:col-span-5">
                                    <CardHeader className="space-y-3 pb-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <CardTitle className="text-base">
                                                {t("Today's Issued Serials")}
                                            </CardTitle>
                                            <Badge variant="secondary">
                                                {todaySerials.length}
                                            </Badge>
                                        </div>
                                        <Input
                                            value={serialSearch}
                                            onChange={(event) =>
                                                setSerialSearch(
                                                    event.target.value,
                                                )
                                            }
                                            placeholder={t(
                                                'Filter serial #, patient or doctor…',
                                            )}
                                        />
                                    </CardHeader>
                                    <CardContent className="space-y-2.5">
                                        {filteredTodaySerials.length === 0 ? (
                                            <p className="py-8 text-center text-sm text-muted-foreground">
                                                {t(
                                                    'No serials issued today yet.',
                                                )}
                                            </p>
                                        ) : (
                                            <div className="max-h-[640px] space-y-2 overflow-y-auto pr-1">
                                                {filteredTodaySerials.map(
                                                    (item) => (
                                                        <div
                                                            key={item.id}
                                                            className="space-y-2 rounded-lg border p-3 text-sm"
                                                        >
                                                            <div className="flex items-start justify-between gap-2">
                                                                <div className="flex items-center gap-2">
                                                                    <Badge
                                                                        variant="outline"
                                                                        className="font-mono text-xs font-bold"
                                                                    >
                                                                        {item.queue_no !==
                                                                        null
                                                                            ? `#${item.queue_no}`
                                                                            : t(
                                                                                  'Sched',
                                                                              )}
                                                                    </Badge>
                                                                    <div>
                                                                        <p className="font-semibold">
                                                                            {item
                                                                                .patient
                                                                                ?.name ??
                                                                                `#${item.patient_id}`}
                                                                        </p>
                                                                        <p className="font-mono text-xs text-muted-foreground">
                                                                            {
                                                                                item
                                                                                    .patient
                                                                                    ?.patient_no
                                                                            }
                                                                            {item
                                                                                .patient
                                                                                ?.phone
                                                                                ? ` · ${item.patient.phone}`
                                                                                : ''}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                                <ClinicStatusBadge
                                                                    status={
                                                                        item.status
                                                                    }
                                                                    label={
                                                                        item.status_label
                                                                    }
                                                                />
                                                            </div>

                                                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                                                                <span>
                                                                    {item.doctor
                                                                        ?.user
                                                                        ?.name ??
                                                                        `#${item.doctor_id}`}
                                                                    {item.slot
                                                                        ? ` · ${formatTime(item.slot.starts_at)}`
                                                                        : ` · ${t('Walk-in')}`}
                                                                </span>
                                                                <span className="font-medium text-foreground">
                                                                    {formatCurrency(
                                                                        item.booked_fee,
                                                                    )}
                                                                </span>
                                                            </div>

                                                            <div className="flex flex-wrap justify-end gap-1.5">
                                                                {can(
                                                                    'appointment.update',
                                                                ) &&
                                                                    (item.status ===
                                                                        'requested' ||
                                                                        item.status ===
                                                                            'confirmed') && (
                                                                        <Button
                                                                            type="button"
                                                                            size="sm"
                                                                            variant="outline"
                                                                            onClick={() =>
                                                                                quickTransitionSerial(
                                                                                    item,
                                                                                    'checked_in',
                                                                                )
                                                                            }
                                                                        >
                                                                            <CheckCircle2 className="mr-1 size-3.5" />
                                                                            {t(
                                                                                'Check in',
                                                                            )}
                                                                        </Button>
                                                                    )}
                                                                {can(
                                                                    'appointment.update',
                                                                ) &&
                                                                    (item.status ===
                                                                        'checked_in' ||
                                                                        item.status ===
                                                                            'ready_for_doctor') && (
                                                                        <Button
                                                                            type="button"
                                                                            size="sm"
                                                                            variant="outline"
                                                                            onClick={() =>
                                                                                setTriageTarget(
                                                                                    item,
                                                                                )
                                                                            }
                                                                        >
                                                                            <Stethoscope className="mr-1 size-3.5" />
                                                                            {t(
                                                                                'Triage / Vitals',
                                                                            )}
                                                                        </Button>
                                                                    )}
                                                                {can(
                                                                    'appointment.update',
                                                                ) &&
                                                                    (item.status ===
                                                                        'checked_in' ||
                                                                        item.status ===
                                                                            'ready_for_doctor') && (
                                                                        <Button
                                                                            type="button"
                                                                            size="sm"
                                                                            variant="outline"
                                                                            onClick={() =>
                                                                                quickTransitionSerial(
                                                                                    item,
                                                                                    'in_consultation',
                                                                                )
                                                                            }
                                                                        >
                                                                            <Play className="mr-1 size-3.5" />
                                                                            {t(
                                                                                'Call',
                                                                            )}
                                                                        </Button>
                                                                    )}
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    variant="secondary"
                                                                    onClick={() =>
                                                                        setSlipTarget(
                                                                            {
                                                                                appointment:
                                                                                    item,
                                                                                bill: null,
                                                                                is_new_patient:
                                                                                    (item
                                                                                        .patient
                                                                                        ?.appointments_count ??
                                                                                        1) <=
                                                                                    1,
                                                                                resolved_follow_ups: 0,
                                                                            },
                                                                        )
                                                                    }
                                                                >
                                                                    <Printer className="mr-1 size-3.5" />
                                                                    {t(
                                                                        'Print Slip',
                                                                    )}
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    ),
                                                )}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </TabsContent>
                    )}

                    <TabsContent value="all" className="space-y-4">
                        <DataTableToolbar
                            searchValue={search}
                            onSearchChange={(value) => {
                                setSearch(value);
                                apply({ search: value, page: 1 });
                            }}
                            searchPlaceholder={t('Search patient or doctor…')}
                        >
                            <div className="w-60">
                                <DoctorCombobox
                                    allowAll
                                    showFee={false}
                                    doctors={doctors}
                                    value={doctorFilter}
                                    onValueChange={(value) => {
                                        setDoctorFilter(value);
                                        apply(
                                            {
                                                doctor_id:
                                                    value === 'all'
                                                        ? undefined
                                                        : value,
                                                page: 1,
                                            },
                                            true,
                                        );
                                    }}
                                />
                            </div>

                            <Select
                                value={statusFilter}
                                onValueChange={(value) => {
                                    setStatusFilter(value);
                                    apply(
                                        {
                                            status:
                                                value === 'all'
                                                    ? undefined
                                                    : value,
                                            page: 1,
                                        },
                                        true,
                                    );
                                }}
                            >
                                <SelectTrigger className="w-40">
                                    <SelectValue
                                        placeholder={t('All statuses')}
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        {t('All statuses')}
                                    </SelectItem>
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

                            <DataTablePerPage
                                value={appointments.meta.per_page}
                                disabled={isLoading}
                                onChange={(perPage) =>
                                    apply({ per_page: perPage, page: 1 }, true)
                                }
                            />
                        </DataTableToolbar>

                        <div className="space-y-4">
                            <DataTable
                                columns={columns}
                                data={appointments.data}
                                isLoading={isLoading}
                                sorting={sorting}
                                onRowClick={setDetailsTarget}
                                onSortingChange={(next) => {
                                    const [first] = next;
                                    apply(
                                        {
                                            order_by:
                                                first?.id ?? 'requested_at',
                                            order_direction: first?.desc
                                                ? 'desc'
                                                : 'asc',
                                            page: 1,
                                        },
                                        true,
                                    );
                                }}
                                emptyState={{
                                    icon: CalendarCheck,
                                    title: t('No appointments found'),
                                    description: t(
                                        'Schedule a patient appointment to begin check-ins and consultations.',
                                    ),
                                }}
                            />

                            <DataTablePagination
                                meta={appointments.meta}
                                disabled={isLoading}
                                onPageChange={(page) => apply({ page }, true)}
                            />
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            <TokenSlipDialog
                open={slipTarget !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSlipTarget(null);
                    }
                }}
                appointment={slipTarget?.appointment ?? null}
                bill={slipTarget?.bill}
                isNewPatient={slipTarget?.is_new_patient}
                resolvedFollowUps={slipTarget?.resolved_follow_ups}
            />

            <AppointmentFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                statuses={statuses}
                patients={patients}
                doctors={doctors}
                availableSlots={availableSlots}
                appointment={editing}
            />

            <AppointmentTransitionDialog
                appointment={transitionTarget}
                onOpenChange={(open) => {
                    if (!open) {
                        setTransitionTarget(null);
                    }
                }}
                statuses={statuses}
                availableSlots={availableSlots}
            />

            <AppointmentDetailsSheet
                appointment={detailsTarget}
                onOpenChange={(open) => {
                    if (!open) {
                        setDetailsTarget(null);
                    }
                }}
            />

            <AppointmentTriageDialog
                appointment={triageTarget}
                onOpenChange={(open) => {
                    if (!open) {
                        setTriageTarget(null);
                    }
                }}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete appointment?')}
                description={t(
                    'This appointment and its slot reservation will be removed.',
                )}
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />
        </>
    );
}

AppointmentsIndex.layout = {
    breadcrumbs: [{ title: 'Appointments', href: index() }],
};
