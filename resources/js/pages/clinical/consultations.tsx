import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    AlertCircle,
    CalendarPlus,
    Check,
    ClipboardList,
    Clock,
    Copy,
    DoorOpen,
    Download,
    ExternalLink,
    Eye,
    FileText,
    History,
    MoreHorizontal,
    Pencil,
    Pill,
    Play,
    Plus,
    Stethoscope,
    Trash2,
    Upload,
    UserCheck,
    XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { PageHeader } from '@/components/app/page-header';
import {
    ConsultationFormDialog,
    PatientReportFormDialog,
    PrescriptionDetailsSheet,
    PrescriptionFormDialog,
} from '@/components/clinic/clinical-dialogs';
import { ClinicStatusBadge } from '@/components/clinic/status-badge';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useCan } from '@/hooks/use-can';
import {
    useDataTableFilters,
    type TableFilters,
} from '@/hooks/use-data-table-filters';
import { useTranslation } from '@/hooks/use-translation';
import { toDateInputValue } from '@/lib/datetime';
import { formatDate, formatDateTime, formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
    destroy,
    index,
    store as storeConsultation,
    update as updateConsultation,
} from '@/routes/consultations';
import { transition as transitionQueueAppointment } from '@/routes/consultations/appointments';
import {
    destroy as destroyPatientReport,
    download as downloadPatientReport,
} from '@/routes/patient-reports';
import {
    destroy as destroyPrescription,
    pdf as prescriptionPdf,
} from '@/routes/prescriptions';
import type {
    Appointment,
    AppointmentStatus,
    Consultation,
    Doctor,
    Medicine,
    Paginated,
    Patient,
    PatientClinicalHistory,
    PatientReport,
    Prescription,
    PrescriptionItem,
    SelectOption,
} from '@/types';

type Filters = {
    search?: string | null;
    appointment_id?: string | number | null;
    completed?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    consultations: Paginated<Consultation>;
    todayQueue: Appointment[];
    patientHistories: Record<string, PatientClinicalHistory>;
    doctors: Doctor[];
    medicines: Medicine[];
    prescriptionStatuses: SelectOption[];
    patients: Patient[];
    selectedDoctorId?: number | null;
    filters: Filters;
    appointments: Appointment[];
};

type QueueFilterStatus =
    | 'all'
    | 'waiting'
    | 'in_consultation'
    | 'completed'
    | 'cancelled';

type RoomWorkspaceTab = 'notes' | 'prescriptions' | 'reports' | 'history';

function addDaysToInputDate(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const pad = (val: number) => String(val).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function addMonthsToInputDate(months: number): string {
    const date = new Date();
    date.setMonth(date.getMonth() + months);
    const pad = (val: number) => String(val).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function elapsedMinutesSince(
    isoTimestamp?: string | null,
    nowMs?: number | null,
): number | null {
    if (!isoTimestamp || nowMs === null || nowMs === undefined) {
        return null;
    }
    const ts = new Date(isoTimestamp).getTime();
    if (Number.isNaN(ts)) {
        return null;
    }
    return Math.max(0, Math.floor((nowMs - ts) / 60_000));
}

function waitBadgeClass(minutes: number | null): string {
    if (minutes === null) {
        return 'border-border text-muted-foreground';
    }
    if (minutes >= 45) {
        return 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400';
    }
    if (minutes >= 15) {
        return 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400';
    }
    return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
}

function formatWaitDuration(minutes: number | null): string {
    if (minutes === null) {
        return '—';
    }
    if (minutes < 60) {
        return `${minutes}m`;
    }
    const hrs = Math.floor(minutes / 60);
    const rem = minutes % 60;
    return `${hrs}h ${rem}m`;
}

export default function ConsultationsIndex({
    consultations,
    todayQueue,
    patientHistories,
    doctors,
    medicines,
    prescriptionStatuses,
    patients,
    selectedDoctorId,
    filters,
    appointments,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();
    const isPatientOnly =
        !can('consultation.create') && !can('consultation.view.all');

    const [activeTab, setActiveTab] = useState<'room' | 'queue' | 'records'>(
        () =>
            isPatientOnly ||
            filters.search ||
            filters.completed ||
            filters.appointment_id ||
            Number(filters.page ?? 1) > 1
                ? 'records'
                : 'room',
    );
    const [doctorFilter, setDoctorFilter] = useState<string>(
        selectedDoctorId ? String(selectedDoctorId) : 'all',
    );
    const [queueStatusFilter, setQueueStatusFilter] =
        useState<QueueFilterStatus>('all');
    const [selectedAppointmentId, setSelectedAppointmentId] = useState<
        number | null
    >(null);
    const [nowMs, setNowMs] = useState<number | null>(null);

    const [search, setSearch] = useState(filters.search ?? '');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Consultation | undefined>(undefined);
    const [pendingDelete, setPendingDelete] = useState<Consultation | null>(
        null,
    );

    useEffect(() => {
        setNowMs(Date.now());
        const timer = window.setInterval(() => {
            setNowMs(Date.now());
        }, 30_000);
        return () => window.clearInterval(timer);
    }, []);

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const doctorScopedQueue = useMemo(() => {
        if (doctorFilter === 'all') {
            return todayQueue;
        }
        return todayQueue.filter(
            (item) => String(item.doctor_id) === doctorFilter,
        );
    }, [doctorFilter, todayQueue]);

    const waitingQueue = useMemo(
        () =>
            doctorScopedQueue.filter((item) =>
                [
                    'ready_for_doctor',
                    'checked_in',
                    'confirmed',
                    'requested',
                ].includes(item.status),
            ),
        [doctorScopedQueue],
    );

    const activeAppointment = useMemo(() => {
        if (selectedAppointmentId !== null) {
            const explicit = doctorScopedQueue.find(
                (item) => item.id === selectedAppointmentId,
            );
            if (explicit) {
                return explicit;
            }
        }
        return (
            doctorScopedQueue.find(
                (item) => item.status === 'in_consultation',
            ) ?? null
        );
    }, [doctorScopedQueue, selectedAppointmentId]);

    const activeDoctorFilterId =
        doctorFilter !== 'all' ? Number(doctorFilter) : null;

    const queueStatusCounts = useMemo(
        () => ({
            all: doctorScopedQueue.length,
            waiting: waitingQueue.length,
            in_consultation: doctorScopedQueue.filter(
                (a) => a.status === 'in_consultation',
            ).length,
            completed: doctorScopedQueue.filter((a) => a.status === 'completed')
                .length,
            cancelled: doctorScopedQueue.filter(
                (a) => a.status === 'cancelled' || a.status === 'no_show',
            ).length,
        }),
        [doctorScopedQueue, waitingQueue.length],
    );

    const filteredQueueRows = useMemo(() => {
        return doctorScopedQueue.filter((item) => {
            if (queueStatusFilter === 'all') {
                return true;
            }
            if (queueStatusFilter === 'waiting') {
                return [
                    'ready_for_doctor',
                    'checked_in',
                    'confirmed',
                    'requested',
                ].includes(item.status);
            }
            if (queueStatusFilter === 'cancelled') {
                return item.status === 'cancelled' || item.status === 'no_show';
            }
            return item.status === queueStatusFilter;
        });
    }, [doctorScopedQueue, queueStatusFilter]);

    const handleDoctorFilterChange = (val: string) => {
        setDoctorFilter(val);
        setSelectedAppointmentId(null);
        router.get(
            index.url(
                val === 'all' ? undefined : { query: { doctor_id: val } },
            ),
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    const transitionQueueStatus = (
        appointment: Appointment,
        nextStatus: AppointmentStatus,
        openInRoom = false,
    ) => {
        router.post(
            transitionQueueAppointment.url(appointment.id),
            {
                status: nextStatus,
                ...(activeDoctorFilterId
                    ? { doctor_id: activeDoctorFilterId }
                    : {}),
            },
            {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => {
                    if (openInRoom) {
                        setSelectedAppointmentId(appointment.id);
                        setActiveTab('room');
                    }
                },
            },
        );
    };

    const columns: ColumnDef<Consultation>[] = [
        {
            id: 'patient',
            header: () => t('Patient'),
            cell: ({ row }) => (
                <div>
                    <p className="font-medium">
                        {row.original.appointment?.patient?.name ??
                            `#${row.original.appointment_id}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {row.original.appointment?.patient?.patient_no}
                    </p>
                </div>
            ),
        },
        {
            id: 'doctor',
            header: () => t('Doctor'),
            cell: ({ row }) =>
                row.original.appointment?.doctor?.user?.name ?? '—',
        },
        {
            accessorKey: 'diagnosis',
            header: () => t('Diagnosis'),
            cell: ({ row }) => (
                <span className="line-clamp-2 max-w-xs text-sm">
                    {row.original.diagnosis ?? '—'}
                </span>
            ),
        },
        {
            accessorKey: 'completed_at',
            header: () => t('Status'),
            cell: ({ row }) =>
                row.original.completed_at ? (
                    <Badge variant="default">{t('Completed')}</Badge>
                ) : (
                    <Badge variant="secondary">{t('In progress')}</Badge>
                ),
        },
        {
            accessorKey: 'created_at',
            header: () => t('Recorded'),
            cell: ({ row }) => formatDateTime(row.original.created_at),
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) => {
                const canUpdate = can('consultation.update');
                const canDelete = can('consultation.delete');
                if (!canUpdate && !canDelete) {
                    return null;
                }

                return (
                    <div className="flex justify-end">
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
                                    <DropdownMenuItem
                                        onSelect={() => {
                                            setEditing(row.original);
                                            setFormOpen(true);
                                        }}
                                    >
                                        <Pencil className="mr-2 size-4" />
                                        {t('Edit')}
                                    </DropdownMenuItem>
                                )}
                                {canDelete && (
                                    <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            variant="destructive"
                                            onSelect={() =>
                                                setPendingDelete(row.original)
                                            }
                                        >
                                            <Trash2 className="mr-2 size-4" />
                                            {t('Delete')}
                                        </DropdownMenuItem>
                                    </>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                );
            },
        },
    ];

    const confirmDelete = () => {
        if (!pendingDelete) {
            return;
        }
        router.delete(
            destroy.url(pendingDelete.id, {
                query: activeDoctorFilterId
                    ? { doctor_id: activeDoctorFilterId }
                    : undefined,
            }),
            {
                preserveState: true,
                preserveScroll: true,
                onFinish: () => setPendingDelete(null),
            },
        );
    };

    const nextWaiting = waitingQueue[0] ?? null;
    const activePatientHistory = activeAppointment
        ? (patientHistories[String(activeAppointment.patient_id)] ?? {
              consultations: [],
              reports: [],
          })
        : { consultations: [], reports: [] };

    return (
        <>
            <Head title={t('Consultations')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={
                        isPatientOnly
                            ? t('My Consultations')
                            : t('Consultations & Doctor Room')
                    }
                    description={
                        isPatientOnly
                            ? t(
                                  'Review your completed and ongoing consultation records.',
                              )
                            : t(
                                  'Call queued patients into the chamber, review previous clinical history and lab reports, issue prescriptions and manage consultation records.',
                              )
                    }
                    actions={
                        !isPatientOnly ? (
                            <div className="flex flex-wrap items-center gap-2">
                                <Select
                                    value={doctorFilter}
                                    onValueChange={handleDoctorFilterChange}
                                >
                                    <SelectTrigger className="w-52">
                                        <SelectValue
                                            placeholder={t('All doctors')}
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            {t('All doctors')}
                                        </SelectItem>
                                        {doctors.map((doctor) => (
                                            <SelectItem
                                                key={doctor.id}
                                                value={String(doctor.id)}
                                            >
                                                {doctor.user?.name ??
                                                    `#${doctor.id}`}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                {can('consultation.create') && (
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setEditing(undefined);
                                            setFormOpen(true);
                                        }}
                                    >
                                        <Plus />
                                        {t('New consultation')}
                                    </Button>
                                )}
                            </div>
                        ) : undefined
                    }
                />

                <Tabs
                    value={activeTab}
                    onValueChange={(value) =>
                        setActiveTab(value as 'room' | 'queue' | 'records')
                    }
                    className="space-y-4"
                >
                    {!isPatientOnly && (
                        <TabsList>
                            <TabsTrigger value="room">
                                <DoorOpen className="mr-1.5 size-4" />
                                {t('Doctor Room')}
                                {queueStatusCounts.in_consultation > 0 && (
                                    <Badge variant="default" className="ml-2">
                                        {queueStatusCounts.in_consultation}
                                    </Badge>
                                )}
                            </TabsTrigger>
                            <TabsTrigger value="queue">
                                <Clock className="mr-1.5 size-4" />
                                {t("Today's Queue")} ({doctorScopedQueue.length}
                                )
                            </TabsTrigger>
                            <TabsTrigger value="records">
                                <ClipboardList className="mr-1.5 size-4" />
                                {t('Consultation Records')} (
                                {consultations.meta.total})
                            </TabsTrigger>
                        </TabsList>
                    )}

                    <TabsContent value="room" className="space-y-4">
                        <div className="grid gap-6 lg:grid-cols-12">
                            <div className="space-y-4 lg:col-span-8">
                                {activeAppointment ? (
                                    <DoctorRoomWorkspace
                                        key={activeAppointment.id}
                                        appointment={activeAppointment}
                                        history={activePatientHistory}
                                        medicines={medicines}
                                        prescriptionStatuses={
                                            prescriptionStatuses
                                        }
                                        patients={patients}
                                        doctorId={activeDoctorFilterId}
                                        nowMs={nowMs}
                                        onCompleted={() =>
                                            setSelectedAppointmentId(null)
                                        }
                                    />
                                ) : (
                                    <Card>
                                        <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
                                            <div className="rounded-full bg-muted p-3">
                                                <Stethoscope className="size-6 text-muted-foreground" />
                                            </div>
                                            <div className="space-y-1">
                                                <h3 className="text-base font-semibold">
                                                    {t(
                                                        'No patient currently in consultation',
                                                    )}
                                                </h3>
                                                <p className="max-w-md text-sm text-muted-foreground">
                                                    {t(
                                                        'Call the next patient from the waiting queue to open their clinical workspace, history, prescriptions and reports.',
                                                    )}
                                                </p>
                                            </div>
                                            {nextWaiting &&
                                                can('appointment.update') && (
                                                    <Button
                                                        onClick={() =>
                                                            transitionQueueStatus(
                                                                nextWaiting,
                                                                'in_consultation',
                                                                true,
                                                            )
                                                        }
                                                    >
                                                        <Play className="mr-1.5 size-4" />
                                                        {t('Call Next Patient')}
                                                        :{' '}
                                                        {nextWaiting.queue_no !==
                                                        null
                                                            ? `#${nextWaiting.queue_no} `
                                                            : ''}
                                                        {
                                                            nextWaiting.patient
                                                                ?.name
                                                        }
                                                    </Button>
                                                )}
                                        </CardContent>
                                    </Card>
                                )}
                            </div>

                            <Card className="h-fit lg:col-span-4">
                                <CardHeader className="pb-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <div>
                                            <CardTitle className="text-base">
                                                {t('Waiting Queue')}
                                            </CardTitle>
                                            <CardDescription>
                                                {t(
                                                    'Patients checked in or scheduled for today.',
                                                )}
                                            </CardDescription>
                                        </div>
                                        <Badge variant="secondary">
                                            {waitingQueue.length}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-2.5">
                                    {waitingQueue.length === 0 ? (
                                        <p className="py-8 text-center text-sm text-muted-foreground">
                                            {t(
                                                'Waiting queue is currently empty.',
                                            )}
                                        </p>
                                    ) : (
                                        <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
                                            {waitingQueue.map((item) => {
                                                const waitMins =
                                                    elapsedMinutesSince(
                                                        item.checked_in_at ??
                                                            item.requested_at,
                                                        nowMs,
                                                    );
                                                return (
                                                    <div
                                                        key={item.id}
                                                        className="space-y-2 rounded-lg border p-3 text-sm"
                                                    >
                                                        <div className="flex items-start justify-between gap-2">
                                                            <div className="flex items-center gap-2">
                                                                <Badge
                                                                    variant="outline"
                                                                    className="font-mono font-bold"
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
                                                                    <p className="text-xs text-muted-foreground">
                                                                        {
                                                                            item
                                                                                .patient
                                                                                ?.patient_no
                                                                        }
                                                                        {item
                                                                            .doctor
                                                                            ?.user
                                                                            ?.name
                                                                            ? ` · ${item.doctor.user.name}`
                                                                            : ''}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <Badge
                                                                variant="outline"
                                                                className={cn(
                                                                    'text-xs tabular-nums',
                                                                    waitBadgeClass(
                                                                        waitMins,
                                                                    ),
                                                                )}
                                                            >
                                                                <Clock className="mr-1 size-3" />
                                                                {formatWaitDuration(
                                                                    waitMins,
                                                                )}
                                                            </Badge>
                                                        </div>

                                                        <div className="flex items-center justify-between gap-2">
                                                            <ClinicStatusBadge
                                                                status={
                                                                    item.status
                                                                }
                                                                label={
                                                                    item.status_label
                                                                }
                                                            />
                                                            {can(
                                                                'appointment.update',
                                                            ) && (
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        transitionQueueStatus(
                                                                            item,
                                                                            'in_consultation',
                                                                            true,
                                                                        )
                                                                    }
                                                                >
                                                                    <Play className="mr-1 size-3.5" />
                                                                    {t(
                                                                        'Call Patient',
                                                                    )}
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="queue" className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            {(
                                [
                                    ['all', t('All')],
                                    ['waiting', t('Waiting / Checked in')],
                                    ['in_consultation', t('In Consultation')],
                                    ['completed', t('Completed')],
                                    ['cancelled', t('Cancelled')],
                                ] as Array<[QueueFilterStatus, string]>
                            ).map(([statusKey, label]) => (
                                <Button
                                    key={statusKey}
                                    type="button"
                                    size="sm"
                                    variant={
                                        queueStatusFilter === statusKey
                                            ? 'default'
                                            : 'outline'
                                    }
                                    onClick={() =>
                                        setQueueStatusFilter(statusKey)
                                    }
                                >
                                    {label} ({queueStatusCounts[statusKey]})
                                </Button>
                            ))}
                        </div>

                        {filteredQueueRows.length === 0 ? (
                            <Card>
                                <CardContent className="py-12 text-center text-sm text-muted-foreground">
                                    {t('No queue entries match this filter.')}
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                                {filteredQueueRows.map((item) => {
                                    const waitMins = elapsedMinutesSince(
                                        item.checked_in_at ?? item.requested_at,
                                        nowMs,
                                    );
                                    const isOld =
                                        (item.patient?.appointments_count ??
                                            1) > 1;
                                    return (
                                        <Card key={item.id}>
                                            <CardContent className="space-y-3 pt-4">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex items-center gap-2">
                                                        <Badge
                                                            variant="outline"
                                                            className="font-mono text-sm font-bold"
                                                        >
                                                            {item.queue_no !==
                                                            null
                                                                ? `#${item.queue_no}`
                                                                : t('Sched')}
                                                        </Badge>
                                                        <div>
                                                            <p className="font-semibold">
                                                                {item.patient
                                                                    ?.name ??
                                                                    `#${item.patient_id}`}
                                                            </p>
                                                            <p className="font-mono text-xs text-muted-foreground">
                                                                {
                                                                    item.patient
                                                                        ?.patient_no
                                                                }{' '}
                                                                ·{' '}
                                                                {
                                                                    item.patient
                                                                        ?.phone
                                                                }
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <ClinicStatusBadge
                                                        status={item.status}
                                                        label={
                                                            item.status_label
                                                        }
                                                    />
                                                </div>

                                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                                                    <span>
                                                        {item.doctor?.user
                                                            ?.name ??
                                                            `#${item.doctor_id}`}
                                                        {item.doctor?.department
                                                            ?.name
                                                            ? ` · ${item.doctor.department.name}`
                                                            : ''}
                                                    </span>
                                                    <div className="flex items-center gap-1.5">
                                                        <Badge
                                                            variant={
                                                                isOld
                                                                    ? 'secondary'
                                                                    : 'outline'
                                                            }
                                                            className="text-[10px]"
                                                        >
                                                            {isOld
                                                                ? t(
                                                                      'Old Patient',
                                                                  )
                                                                : t(
                                                                      'New Patient',
                                                                  )}
                                                        </Badge>
                                                        <Badge
                                                            variant="outline"
                                                            className={cn(
                                                                'text-[10px] tabular-nums',
                                                                waitBadgeClass(
                                                                    waitMins,
                                                                ),
                                                            )}
                                                        >
                                                            {formatWaitDuration(
                                                                waitMins,
                                                            )}
                                                        </Badge>
                                                    </div>
                                                </div>

                                                {(item.consultation?.symptoms ||
                                                    item.consultation
                                                        ?.observations) && (
                                                    <div className="rounded-md bg-muted/50 px-2.5 py-1.5 text-xs text-muted-foreground">
                                                        {item.consultation
                                                            .symptoms && (
                                                            <p className="line-clamp-1">
                                                                <span className="font-medium text-foreground">
                                                                    {t(
                                                                        'Symptoms',
                                                                    )}
                                                                    :{' '}
                                                                </span>
                                                                {
                                                                    item
                                                                        .consultation
                                                                        .symptoms
                                                                }
                                                            </p>
                                                        )}
                                                        {item.consultation
                                                            .observations && (
                                                            <p className="line-clamp-1">
                                                                <span className="font-medium text-foreground">
                                                                    {t(
                                                                        'Vitals',
                                                                    )}
                                                                    :{' '}
                                                                </span>
                                                                {
                                                                    item
                                                                        .consultation
                                                                        .observations
                                                                }
                                                            </p>
                                                        )}
                                                    </div>
                                                )}

                                                <div className="flex flex-wrap justify-end gap-1.5 border-t pt-2.5">
                                                    {can(
                                                        'appointment.update',
                                                    ) &&
                                                        [
                                                            'requested',
                                                            'confirmed',
                                                            'checked_in',
                                                            'ready_for_doctor',
                                                        ].includes(
                                                            item.status,
                                                        ) && (
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                onClick={() =>
                                                                    transitionQueueStatus(
                                                                        item,
                                                                        'in_consultation',
                                                                        true,
                                                                    )
                                                                }
                                                            >
                                                                <Play className="mr-1 size-3.5" />
                                                                {t('Open Room')}
                                                            </Button>
                                                        )}

                                                    {item.status ===
                                                        'in_consultation' && (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="secondary"
                                                            onClick={() => {
                                                                setSelectedAppointmentId(
                                                                    item.id,
                                                                );
                                                                setActiveTab(
                                                                    'room',
                                                                );
                                                            }}
                                                        >
                                                            <DoorOpen className="mr-1 size-3.5" />
                                                            {t('Open Room')}
                                                        </Button>
                                                    )}

                                                    {can(
                                                        'appointment.update',
                                                    ) &&
                                                        item.status ===
                                                            'in_consultation' && (
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() =>
                                                                    transitionQueueStatus(
                                                                        item,
                                                                        'completed',
                                                                    )
                                                                }
                                                            >
                                                                <Check className="mr-1 size-3.5" />
                                                                {t('Mark Done')}
                                                            </Button>
                                                        )}

                                                    {can(
                                                        'appointment.update',
                                                    ) &&
                                                        [
                                                            'requested',
                                                            'confirmed',
                                                            'checked_in',
                                                            'ready_for_doctor',
                                                        ].includes(
                                                            item.status,
                                                        ) && (
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                variant="ghost"
                                                                onClick={() =>
                                                                    transitionQueueStatus(
                                                                        item,
                                                                        'cancelled',
                                                                    )
                                                                }
                                                            >
                                                                <XCircle className="mr-1 size-3.5 text-destructive" />
                                                                {t('Cancel')}
                                                            </Button>
                                                        )}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="records" className="space-y-4">
                        <DataTableToolbar
                            searchValue={search}
                            onSearchChange={(value) => {
                                setSearch(value);
                                apply({ search: value, page: 1 });
                            }}
                            searchPlaceholder={t(
                                'Search diagnosis, symptoms or patient…',
                            )}
                        >
                            <DataTablePerPage
                                value={consultations.meta.per_page}
                                disabled={isLoading}
                                onChange={(perPage) =>
                                    apply({ per_page: perPage, page: 1 }, true)
                                }
                            />
                        </DataTableToolbar>

                        <div className="space-y-4">
                            <DataTable
                                columns={columns}
                                data={consultations.data}
                                isLoading={isLoading}
                                emptyState={{
                                    icon: ClipboardList,
                                    title: t('No consultations found'),
                                    description: t(
                                        'Start a consultation from a scheduled appointment.',
                                    ),
                                }}
                            />

                            <DataTablePagination
                                meta={consultations.meta}
                                disabled={isLoading}
                                onPageChange={(page) => apply({ page }, true)}
                            />
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            <ConsultationFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                appointments={appointments}
                consultation={editing}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete consultation?')}
                description={t(
                    'This consultation record will be permanently deleted.',
                )}
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />
        </>
    );
}

function DoctorRoomWorkspace({
    appointment,
    history,
    medicines,
    prescriptionStatuses,
    patients,
    doctorId,
    nowMs,
    onCompleted,
}: {
    appointment: Appointment;
    history: PatientClinicalHistory;
    medicines: Medicine[];
    prescriptionStatuses: SelectOption[];
    patients: Patient[];
    doctorId: number | null;
    nowMs: number | null;
    onCompleted: () => void;
}) {
    const can = useCan();
    const { t } = useTranslation();

    const consultation = appointment.consultation ?? null;
    const existingFollowUp =
        consultation?.follow_ups?.find((item) => item.status === 'pending') ??
        consultation?.follow_ups?.[0] ??
        null;

    const [roomTab, setRoomTab] = useState<RoomWorkspaceTab>('notes');
    const [symptoms, setSymptoms] = useState(consultation?.symptoms ?? '');
    const [observations, setObservations] = useState(
        consultation?.observations ?? '',
    );
    const [diagnosis, setDiagnosis] = useState(consultation?.diagnosis ?? '');
    const [treatmentNotes, setTreatmentNotes] = useState(
        consultation?.treatment_notes ?? '',
    );
    const [followUpDate, setFollowUpDate] = useState(
        existingFollowUp ? toDateInputValue(existingFollowUp.visit_date) : '',
    );
    const [followUpNotes, setFollowUpNotes] = useState(
        existingFollowUp?.notes ?? '',
    );
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    // In-room prescription management state
    const [rxDialogOpen, setRxDialogOpen] = useState(false);
    const [editingRx, setEditingRx] = useState<Prescription | undefined>(
        undefined,
    );
    const [prefillRxItems, setPrefillRxItems] = useState<
        PrescriptionItem[] | undefined
    >(undefined);
    const [rxDetailsTarget, setRxDetailsTarget] = useState<Prescription | null>(
        null,
    );
    const [pendingDeleteRx, setPendingDeleteRx] = useState<Prescription | null>(
        null,
    );
    const [pendingOpenRxAfterDraft, setPendingOpenRxAfterDraft] =
        useState(false);

    // In-room patient report management state
    const [reportDialogOpen, setReportDialogOpen] = useState(false);
    const [editingReport, setEditingReport] = useState<
        PatientReport | undefined
    >(undefined);
    const [pendingDeleteReport, setPendingDeleteReport] =
        useState<PatientReport | null>(null);

    // Open Prescription dialog automatically after draft consultation is auto-created
    useEffect(() => {
        if (pendingOpenRxAfterDraft && consultation) {
            setPendingOpenRxAfterDraft(false);
            setEditingRx(undefined);
            setRxDialogOpen(true);
        }
    }, [pendingOpenRxAfterDraft, consultation]);

    const elapsedMins = elapsedMinutesSince(
        appointment.checked_in_at ?? appointment.updated_at,
        nowMs,
    );
    const previousConsultations = useMemo(
        () =>
            history.consultations.filter(
                (item) => item.id !== consultation?.id,
            ),
        [history.consultations, consultation?.id],
    );
    const isOldPatient =
        (appointment.patient?.appointments_count ?? 1) > 1 ||
        previousConsultations.length > 0;
    const canSave = consultation
        ? can('consultation.update')
        : can('consultation.create');

    const currentPrescriptions = useMemo(
        () => consultation?.prescriptions ?? [],
        [consultation?.prescriptions],
    );

    const previousPrescriptions = useMemo(() => {
        const list: Array<{
            prescription: Prescription;
            consultation: Consultation;
        }> = [];
        for (const prevCons of previousConsultations) {
            for (const rx of prevCons.prescriptions ?? []) {
                list.push({ prescription: rx, consultation: prevCons });
            }
        }
        return list;
    }, [previousConsultations]);

    const patientReports = useMemo(() => {
        if (history.reports.length > 0) {
            return history.reports;
        }
        return consultation?.patient_reports ?? [];
    }, [history.reports, consultation?.patient_reports]);

    const roomConsultationOptions = useMemo(() => {
        const merged: Consultation[] = [];
        if (consultation) {
            merged.push({
                ...consultation,
                appointment,
            });
        }
        for (const item of history.consultations) {
            if (!merged.some((existing) => existing.id === item.id)) {
                merged.push(item);
            }
        }
        return merged;
    }, [appointment, consultation, history.consultations]);

    const saveConsultation = (
        complete: boolean,
        afterDraftCreated?: () => void,
    ) => {
        setErrors({});
        setSubmitting(true);

        const payload = {
            appointment_id: appointment.id,
            symptoms,
            observations,
            diagnosis,
            treatment_notes: treatmentNotes,
            complete,
            follow_up_date: followUpDate || null,
            follow_up_notes: followUpNotes || null,
            ...(doctorId ? { doctor_id: doctorId } : {}),
        };

        const options = {
            preserveState: !complete,
            preserveScroll: true,
            onSuccess: () => {
                if (complete) {
                    onCompleted();
                } else if (afterDraftCreated) {
                    afterDraftCreated();
                }
            },
            onError: (err: Record<string, string>) => {
                setErrors(err);
                setPendingOpenRxAfterDraft(false);
            },
            onFinish: () => setSubmitting(false),
        };

        if (consultation) {
            router.patch(
                updateConsultation.url(consultation.id),
                payload,
                options,
            );
        } else {
            router.post(storeConsultation.url(), payload, options);
        }
    };

    const handleOpenNewPrescription = (itemsToCopy?: PrescriptionItem[]) => {
        setPrefillRxItems(itemsToCopy);
        setEditingRx(undefined);

        if (consultation) {
            setRxDialogOpen(true);
            return;
        }

        if (!can('consultation.create')) {
            return;
        }

        setPendingOpenRxAfterDraft(true);
        saveConsultation(false);
    };

    const confirmDeletePrescription = () => {
        if (!pendingDeleteRx) {
            return;
        }
        router.delete(
            destroyPrescription.url(pendingDeleteRx.id, {
                query: {
                    redirect_to: 'consultations',
                    ...(doctorId ? { doctor_id: doctorId } : {}),
                },
            }),
            {
                preserveState: true,
                preserveScroll: true,
                onFinish: () => setPendingDeleteRx(null),
            },
        );
    };

    const confirmDeleteReport = () => {
        if (!pendingDeleteReport) {
            return;
        }
        router.delete(
            destroyPatientReport.url(pendingDeleteReport.id, {
                query: {
                    redirect_to: 'consultations',
                    ...(doctorId ? { doctor_id: doctorId } : {}),
                },
            }),
            {
                preserveState: true,
                preserveScroll: true,
                onFinish: () => setPendingDeleteReport(null),
            },
        );
    };

    return (
        <>
            <Card>
                <CardHeader className="space-y-3 border-b pb-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="default" className="font-mono">
                                    {appointment.queue_no !== null
                                        ? `#${appointment.queue_no}`
                                        : t('Walk-in')}
                                </Badge>
                                <CardTitle className="text-lg">
                                    {appointment.patient?.name ??
                                        `#${appointment.patient_id}`}
                                </CardTitle>
                                <Badge
                                    variant={
                                        isOldPatient ? 'secondary' : 'outline'
                                    }
                                >
                                    {isOldPatient
                                        ? t('Old Patient')
                                        : t('New Patient')}
                                </Badge>
                                {appointment.patient?.blood_group_label && (
                                    <Badge
                                        variant="outline"
                                        className="font-mono"
                                    >
                                        {appointment.patient.blood_group_label}
                                    </Badge>
                                )}
                            </div>
                            <CardDescription className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-mono">
                                    {appointment.patient?.patient_no}
                                </span>
                                {appointment.patient?.phone && (
                                    <>
                                        <span>•</span>
                                        <span className="font-mono">
                                            {appointment.patient.phone}
                                        </span>
                                    </>
                                )}
                                {appointment.patient?.reported_age !== null &&
                                    appointment.patient?.reported_age !==
                                        undefined && (
                                        <>
                                            <span>•</span>
                                            <span>
                                                {
                                                    appointment.patient
                                                        .reported_age
                                                }{' '}
                                                {t('yrs')}
                                            </span>
                                        </>
                                    )}
                                <span>•</span>
                                <span>
                                    {appointment.doctor?.user?.name ??
                                        `#${appointment.doctor_id}`}
                                    {appointment.slot
                                        ? ` (${formatTime(appointment.slot.starts_at)})`
                                        : ''}
                                </span>
                            </CardDescription>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Badge
                                variant="outline"
                                className={cn(
                                    'tabular-nums',
                                    waitBadgeClass(elapsedMins),
                                )}
                            >
                                <Clock className="mr-1 size-3.5" />
                                {formatWaitDuration(elapsedMins)}
                            </Badge>
                            <ClinicStatusBadge
                                status={appointment.status}
                                label={appointment.status_label}
                            />
                        </div>
                    </div>

                    {appointment.patient?.health_notes && (
                        <div className="flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                            <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                            <div>
                                <span className="font-semibold">
                                    {t('Patient Health Notes')}:{' '}
                                </span>
                                <span>{appointment.patient.health_notes}</span>
                            </div>
                        </div>
                    )}
                </CardHeader>

                <CardContent className="pt-4">
                    <Tabs
                        value={roomTab}
                        onValueChange={(value) =>
                            setRoomTab(value as RoomWorkspaceTab)
                        }
                        className="space-y-4"
                    >
                        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
                            <TabsTrigger value="notes">
                                <Stethoscope className="mr-1.5 size-3.5" />
                                {t('Visit & Follow-Up')}
                            </TabsTrigger>
                            <TabsTrigger value="prescriptions">
                                <Pill className="mr-1.5 size-3.5" />
                                {t('Prescriptions')} (
                                {currentPrescriptions.length +
                                    previousPrescriptions.length}
                                )
                            </TabsTrigger>
                            <TabsTrigger value="reports">
                                <FileText className="mr-1.5 size-3.5" />
                                {t('Lab Reports')} ({patientReports.length})
                            </TabsTrigger>
                            <TabsTrigger value="history">
                                <History className="mr-1.5 size-3.5" />
                                {t('Previous History')} (
                                {previousConsultations.length})
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="notes" className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="room-symptoms">
                                        {t('Symptoms')}
                                    </Label>
                                    <Textarea
                                        id="room-symptoms"
                                        rows={3}
                                        value={symptoms}
                                        onChange={(event) =>
                                            setSymptoms(event.target.value)
                                        }
                                        placeholder={t(
                                            'Patient chief complaints…',
                                        )}
                                    />
                                    <InputError message={errors.symptoms} />
                                </div>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="room-observations">
                                        {t('Clinical Observations & Vitals')}
                                    </Label>
                                    <Textarea
                                        id="room-observations"
                                        rows={3}
                                        value={observations}
                                        onChange={(event) =>
                                            setObservations(event.target.value)
                                        }
                                        placeholder={t(
                                            'BP, Temp, SpO2, exam notes…',
                                        )}
                                    />
                                    <InputError message={errors.observations} />
                                </div>
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="room-diagnosis">
                                    {t('Diagnosis')}
                                </Label>
                                <Textarea
                                    id="room-diagnosis"
                                    rows={2}
                                    value={diagnosis}
                                    onChange={(event) =>
                                        setDiagnosis(event.target.value)
                                    }
                                    placeholder={t(
                                        'Primary or provisional diagnosis…',
                                    )}
                                />
                                <InputError message={errors.diagnosis} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="room-treatment">
                                    {t('Treatment & Advice')}
                                </Label>
                                <Textarea
                                    id="room-treatment"
                                    rows={3}
                                    value={treatmentNotes}
                                    onChange={(event) =>
                                        setTreatmentNotes(event.target.value)
                                    }
                                    placeholder={t(
                                        'Recommended tests, medications or advice…',
                                    )}
                                />
                                <InputError message={errors.treatment_notes} />
                            </div>

                            <Separator />

                            <div className="space-y-3 rounded-lg border bg-muted/30 p-3.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <Label className="flex items-center gap-1.5 text-sm font-semibold">
                                        <CalendarPlus className="size-4 text-primary" />
                                        {t('Prescribe Follow-Up Visit')}
                                    </Label>
                                    {followUpDate && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => {
                                                setFollowUpDate('');
                                                setFollowUpNotes('');
                                            }}
                                        >
                                            {t('Clear')}
                                        </Button>
                                    )}
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            setFollowUpDate(
                                                addDaysToInputDate(3),
                                            )
                                        }
                                    >
                                        +3 {t('Days')}
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            setFollowUpDate(
                                                addDaysToInputDate(7),
                                            )
                                        }
                                    >
                                        +1 {t('Week')}
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            setFollowUpDate(
                                                addDaysToInputDate(14),
                                            )
                                        }
                                    >
                                        +2 {t('Weeks')}
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            setFollowUpDate(
                                                addDaysToInputDate(28),
                                            )
                                        }
                                    >
                                        +4 {t('Weeks')}
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            setFollowUpDate(
                                                addMonthsToInputDate(1),
                                            )
                                        }
                                    >
                                        +1 {t('Month')}
                                    </Button>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="room-fu-date">
                                            {t('Follow-up date')}
                                        </Label>
                                        <Input
                                            id="room-fu-date"
                                            type="date"
                                            value={followUpDate}
                                            onChange={(event) =>
                                                setFollowUpDate(
                                                    event.target.value,
                                                )
                                            }
                                        />
                                        <InputError
                                            message={errors.follow_up_date}
                                        />
                                    </div>

                                    <div className="grid gap-1.5">
                                        <Label htmlFor="room-fu-notes">
                                            {t('Follow-up notes')}
                                        </Label>
                                        <Input
                                            id="room-fu-notes"
                                            value={followUpNotes}
                                            onChange={(event) =>
                                                setFollowUpNotes(
                                                    event.target.value,
                                                )
                                            }
                                            placeholder={t(
                                                'e.g. Bring CBC & RBS reports',
                                            )}
                                        />
                                        <InputError
                                            message={errors.follow_up_notes}
                                        />
                                    </div>
                                </div>
                            </div>

                            {canSave && (
                                <div className="flex flex-wrap justify-end gap-2 pt-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={submitting}
                                        onClick={() => saveConsultation(false)}
                                    >
                                        {submitting && (
                                            <Spinner className="mr-2" />
                                        )}
                                        {t('Save Draft')}
                                    </Button>

                                    {followUpDate ? (
                                        <Button
                                            type="button"
                                            disabled={submitting}
                                            onClick={() =>
                                                saveConsultation(true)
                                            }
                                        >
                                            {submitting && (
                                                <Spinner className="mr-2" />
                                            )}
                                            <UserCheck className="mr-1.5 size-4" />
                                            {t(
                                                'Prescribe Follow-Up & Complete',
                                            )}
                                        </Button>
                                    ) : (
                                        <Button
                                            type="button"
                                            disabled={submitting}
                                            onClick={() =>
                                                saveConsultation(true)
                                            }
                                        >
                                            {submitting && (
                                                <Spinner className="mr-2" />
                                            )}
                                            <Check className="mr-1.5 size-4" />
                                            {t('Complete Consultation')}
                                        </Button>
                                    )}
                                </div>
                            )}
                        </TabsContent>

                        <TabsContent
                            value="prescriptions"
                            className="space-y-4"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h4 className="text-sm font-semibold">
                                        {t('Current Visit Prescriptions')}
                                    </h4>
                                    <p className="text-xs text-muted-foreground">
                                        {consultation
                                            ? t(
                                                  'Issue, edit or print prescriptions directly for this consultation.',
                                              )
                                            : t(
                                                  'Adding a prescription will save a draft consultation automatically.',
                                              )}
                                    </p>
                                </div>
                                {can('prescription.create') && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        disabled={submitting}
                                        onClick={() =>
                                            handleOpenNewPrescription()
                                        }
                                    >
                                        {submitting ? (
                                            <Spinner className="mr-1.5" />
                                        ) : (
                                            <Plus className="mr-1.5 size-4" />
                                        )}
                                        {t('New Prescription')}
                                    </Button>
                                )}
                            </div>

                            {currentPrescriptions.length === 0 ? (
                                <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                    {t(
                                        'No prescriptions issued for this visit yet.',
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {currentPrescriptions.map((rx) => (
                                        <RoomPrescriptionCard
                                            key={rx.id}
                                            prescription={rx}
                                            onView={() =>
                                                setRxDetailsTarget(rx)
                                            }
                                            onEdit={
                                                can('prescription.update')
                                                    ? () => {
                                                          setPrefillRxItems(
                                                              undefined,
                                                          );
                                                          setEditingRx(rx);
                                                          setRxDialogOpen(true);
                                                      }
                                                    : undefined
                                            }
                                            onDelete={
                                                can('prescription.delete')
                                                    ? () =>
                                                          setPendingDeleteRx(rx)
                                                    : undefined
                                            }
                                        />
                                    ))}
                                </div>
                            )}

                            {previousPrescriptions.length > 0 && (
                                <>
                                    <Separator />
                                    <div className="space-y-3">
                                        <h4 className="text-sm font-semibold">
                                            {t('Previous Prescriptions')} (
                                            {previousPrescriptions.length})
                                        </h4>
                                        {previousPrescriptions.map(
                                            ({
                                                prescription,
                                                consultation: prevCons,
                                            }) => (
                                                <RoomPrescriptionCard
                                                    key={prescription.id}
                                                    prescription={prescription}
                                                    subtitle={`${formatDateTime(prevCons.appointment?.requested_at ?? prescription.issued_at)}${prevCons.appointment?.doctor?.user?.name ? ` · ${prevCons.appointment.doctor.user.name}` : ''}`}
                                                    onView={() =>
                                                        setRxDetailsTarget({
                                                            ...prescription,
                                                            consultation:
                                                                prevCons,
                                                        })
                                                    }
                                                    onCopy={
                                                        can(
                                                            'prescription.create',
                                                        ) &&
                                                        (
                                                            prescription.items ??
                                                            []
                                                        ).length > 0
                                                            ? () =>
                                                                  handleOpenNewPrescription(
                                                                      prescription.items,
                                                                  )
                                                            : undefined
                                                    }
                                                />
                                            ),
                                        )}
                                    </div>
                                </>
                            )}
                        </TabsContent>

                        <TabsContent value="reports" className="space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h4 className="text-sm font-semibold">
                                        {t('Patient Lab & Diagnostic Reports')}
                                    </h4>
                                    <p className="text-xs text-muted-foreground">
                                        {t(
                                            'Review previous test reports or upload new files for this patient.',
                                        )}
                                    </p>
                                </div>
                                {can('patient-report.create') && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={() => {
                                            setEditingReport(undefined);
                                            setReportDialogOpen(true);
                                        }}
                                    >
                                        <Upload className="mr-1.5 size-4" />
                                        {t('Upload Report')}
                                    </Button>
                                )}
                            </div>

                            {patientReports.length === 0 ? (
                                <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                    {t(
                                        'No diagnostic reports recorded for this patient yet.',
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-2.5">
                                    {patientReports.map((report) => {
                                        const isThisVisit =
                                            consultation !== null &&
                                            report.consultation_id ===
                                                consultation.id;
                                        return (
                                            <div
                                                key={report.id}
                                                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm"
                                            >
                                                <div className="min-w-0 space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <p className="font-medium">
                                                            {report.title}
                                                        </p>
                                                        {isThisVisit && (
                                                            <Badge variant="default">
                                                                {t(
                                                                    'This Visit',
                                                                )}
                                                            </Badge>
                                                        )}
                                                        <Badge
                                                            variant={
                                                                report.shared_at
                                                                    ? 'secondary'
                                                                    : 'outline'
                                                            }
                                                        >
                                                            {report.shared_at
                                                                ? t('Shared')
                                                                : t('Private')}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">
                                                        {formatDate(
                                                            report.report_date,
                                                        )}{' '}
                                                        · {report.mime_type}
                                                        {report.uploader?.name
                                                            ? ` · ${report.uploader.name}`
                                                            : ''}
                                                    </p>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        asChild
                                                    >
                                                        <a
                                                            href={downloadPatientReport.url(
                                                                report.id,
                                                            )}
                                                        >
                                                            <Download className="mr-1.5 size-3.5" />
                                                            {t('Download')}
                                                        </a>
                                                    </Button>

                                                    {can(
                                                        'patient-report.update',
                                                    ) && (
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={t(
                                                                'Edit',
                                                            )}
                                                            onClick={() => {
                                                                setEditingReport(
                                                                    report,
                                                                );
                                                                setReportDialogOpen(
                                                                    true,
                                                                );
                                                            }}
                                                        >
                                                            <Pencil className="size-4" />
                                                        </Button>
                                                    )}

                                                    {can(
                                                        'patient-report.delete',
                                                    ) && (
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={t(
                                                                'Delete',
                                                            )}
                                                            onClick={() =>
                                                                setPendingDeleteReport(
                                                                    report,
                                                                )
                                                            }
                                                        >
                                                            <Trash2 className="size-4 text-destructive" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </TabsContent>

                        <TabsContent value="history" className="space-y-4">
                            {previousConsultations.length === 0 ? (
                                <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                    {t(
                                        'No previous consultation records for this patient.',
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {previousConsultations.map((prev) => (
                                        <div
                                            key={prev.id}
                                            className="space-y-3 rounded-lg border p-3.5 text-sm"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-2">
                                                <div>
                                                    <p className="font-semibold">
                                                        {formatDateTime(
                                                            prev.appointment
                                                                ?.requested_at ??
                                                                prev.created_at,
                                                        )}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {prev.appointment
                                                            ?.doctor?.user
                                                            ?.name ?? '—'}
                                                        {prev.appointment
                                                            ?.doctor?.department
                                                            ?.name
                                                            ? ` · ${prev.appointment.doctor.department.name}`
                                                            : ''}
                                                    </p>
                                                </div>
                                                <Badge
                                                    variant={
                                                        prev.completed_at
                                                            ? 'secondary'
                                                            : 'outline'
                                                    }
                                                >
                                                    {prev.completed_at
                                                        ? t('Completed')
                                                        : t('Draft')}
                                                </Badge>
                                            </div>

                                            {prev.diagnosis && (
                                                <div className="rounded-md bg-muted/50 px-2.5 py-1.5">
                                                    <span className="text-xs font-semibold text-muted-foreground">
                                                        {t('Diagnosis')}:{' '}
                                                    </span>
                                                    <span className="font-medium">
                                                        {prev.diagnosis}
                                                    </span>
                                                </div>
                                            )}

                                            <div className="grid gap-2 text-xs sm:grid-cols-2">
                                                {prev.symptoms && (
                                                    <div>
                                                        <p className="font-medium text-muted-foreground">
                                                            {t('Symptoms')}
                                                        </p>
                                                        <p className="whitespace-pre-line">
                                                            {prev.symptoms}
                                                        </p>
                                                    </div>
                                                )}
                                                {prev.observations && (
                                                    <div>
                                                        <p className="font-medium text-muted-foreground">
                                                            {t('Observations')}
                                                        </p>
                                                        <p className="whitespace-pre-line">
                                                            {prev.observations}
                                                        </p>
                                                    </div>
                                                )}
                                                {prev.treatment_notes && (
                                                    <div className="sm:col-span-2">
                                                        <p className="font-medium text-muted-foreground">
                                                            {t(
                                                                'Treatment & Advice',
                                                            )}
                                                        </p>
                                                        <p className="whitespace-pre-line">
                                                            {
                                                                prev.treatment_notes
                                                            }
                                                        </p>
                                                    </div>
                                                )}
                                            </div>

                                            {(prev.prescriptions ?? []).length >
                                                0 && (
                                                <div className="space-y-1.5 border-t pt-2">
                                                    <p className="text-xs font-semibold text-muted-foreground">
                                                        {t('Prescriptions')}
                                                    </p>
                                                    <div className="space-y-1.5">
                                                        {(
                                                            prev.prescriptions ??
                                                            []
                                                        ).map((rx) => (
                                                            <div
                                                                key={rx.id}
                                                                className="flex flex-wrap items-center justify-between gap-2 rounded border bg-muted/20 px-2.5 py-1.5 text-xs"
                                                            >
                                                                <div className="space-y-0.5">
                                                                    <span className="font-mono font-semibold">
                                                                        {
                                                                            rx.prescription_no
                                                                        }
                                                                    </span>
                                                                    <p className="text-muted-foreground">
                                                                        {(
                                                                            rx.items ??
                                                                            []
                                                                        )
                                                                            .map(
                                                                                (
                                                                                    item,
                                                                                ) =>
                                                                                    `${item.medicine_name} (${item.dose}, ${item.frequency}, ${item.duration})`,
                                                                            )
                                                                            .join(
                                                                                ' · ',
                                                                            )}
                                                                    </p>
                                                                </div>
                                                                <div className="flex items-center gap-1">
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        asChild
                                                                    >
                                                                        <a
                                                                            href={prescriptionPdf.url(
                                                                                rx.id,
                                                                            )}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                        >
                                                                            <ExternalLink className="mr-1 size-3" />
                                                                            {t(
                                                                                'PDF',
                                                                            )}
                                                                        </a>
                                                                    </Button>
                                                                    {can(
                                                                        'prescription.create',
                                                                    ) &&
                                                                        (
                                                                            rx.items ??
                                                                            []
                                                                        )
                                                                            .length >
                                                                            0 && (
                                                                            <Button
                                                                                type="button"
                                                                                variant="outline"
                                                                                size="sm"
                                                                                onClick={() =>
                                                                                    handleOpenNewPrescription(
                                                                                        rx.items,
                                                                                    )
                                                                                }
                                                                            >
                                                                                <Copy className="mr-1 size-3" />
                                                                                {t(
                                                                                    'Copy Rx',
                                                                                )}
                                                                            </Button>
                                                                        )}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {(prev.patient_reports ?? [])
                                                .length > 0 && (
                                                <div className="space-y-1.5 border-t pt-2">
                                                    <p className="text-xs font-semibold text-muted-foreground">
                                                        {t('Reports')}
                                                    </p>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {(
                                                            prev.patient_reports ??
                                                            []
                                                        ).map((rep) => (
                                                            <Button
                                                                key={rep.id}
                                                                variant="outline"
                                                                size="sm"
                                                                asChild
                                                            >
                                                                <a
                                                                    href={downloadPatientReport.url(
                                                                        rep.id,
                                                                    )}
                                                                >
                                                                    <Download className="mr-1 size-3" />
                                                                    {rep.title}
                                                                </a>
                                                            </Button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {(prev.follow_ups ?? []).length >
                                                0 && (
                                                <div className="flex flex-wrap gap-1.5 border-t pt-2">
                                                    {(
                                                        prev.follow_ups ?? []
                                                    ).map((fu) => (
                                                        <Badge
                                                            key={fu.id}
                                                            variant="outline"
                                                            className="text-xs"
                                                        >
                                                            {t('Follow-up')}:{' '}
                                                            {formatDate(
                                                                fu.visit_date,
                                                            )}
                                                            {fu.notes
                                                                ? ` — ${fu.notes}`
                                                                : ''}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            <PrescriptionFormDialog
                open={rxDialogOpen}
                onOpenChange={(open) => {
                    setRxDialogOpen(open);
                    if (!open) {
                        setEditingRx(undefined);
                        setPrefillRxItems(undefined);
                    }
                }}
                statuses={prescriptionStatuses}
                consultations={roomConsultationOptions}
                medicines={medicines}
                prescription={editingRx}
                defaultConsultationId={consultation?.id ?? null}
                prefillItems={prefillRxItems}
                redirectTo="consultations"
                doctorId={doctorId}
            />

            <PrescriptionDetailsSheet
                prescription={rxDetailsTarget}
                onOpenChange={(open) => {
                    if (!open) {
                        setRxDetailsTarget(null);
                    }
                }}
            />

            <PatientReportFormDialog
                open={reportDialogOpen}
                onOpenChange={(open) => {
                    setReportDialogOpen(open);
                    if (!open) {
                        setEditingReport(undefined);
                    }
                }}
                patients={patients}
                consultations={roomConsultationOptions}
                report={editingReport}
                defaultPatientId={appointment.patient_id}
                defaultConsultationId={consultation?.id ?? null}
                redirectTo="consultations"
                doctorId={doctorId}
            />

            <ConfirmDialog
                open={pendingDeleteRx !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDeleteRx(null);
                    }
                }}
                title={t('Delete prescription?')}
                description={t(
                    'This prescription and its medication items will be permanently removed.',
                )}
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDeletePrescription}
            />

            <ConfirmDialog
                open={pendingDeleteReport !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDeleteReport(null);
                    }
                }}
                title={t('Delete patient report?')}
                description={t(
                    'This patient report record will be permanently removed.',
                )}
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDeleteReport}
            />
        </>
    );
}

function RoomPrescriptionCard({
    prescription,
    subtitle,
    onView,
    onEdit,
    onCopy,
    onDelete,
}: {
    prescription: Prescription;
    subtitle?: string;
    onView: () => void;
    onEdit?: () => void;
    onCopy?: () => void;
    onDelete?: () => void;
}) {
    const { t } = useTranslation();

    return (
        <div className="space-y-2.5 rounded-lg border p-3.5 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="font-mono">
                            {prescription.prescription_no}
                        </Badge>
                        <ClinicStatusBadge
                            status={prescription.status}
                            label={prescription.status_label}
                        />
                    </div>
                    <p className="text-xs text-muted-foreground">
                        {subtitle ?? formatDateTime(prescription.issued_at)}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-1">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onView}
                    >
                        <Eye className="mr-1 size-3.5" />
                        {t('Details')}
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                        <a
                            href={prescriptionPdf.url(prescription.id)}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <ExternalLink className="mr-1 size-3.5" />
                            {t('Preview PDF')}
                        </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                        <a
                            href={prescriptionPdf.url(prescription.id, {
                                query: { download: 1 },
                            })}
                        >
                            <Download className="mr-1 size-3.5" />
                            {t('PDF')}
                        </a>
                    </Button>
                    {onCopy && (
                        <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={onCopy}
                        >
                            <Copy className="mr-1 size-3.5" />
                            {t('Copy to Current Rx')}
                        </Button>
                    )}
                    {onEdit && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={t('Edit')}
                            onClick={onEdit}
                        >
                            <Pencil className="size-4" />
                        </Button>
                    )}
                    {onDelete && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={t('Delete')}
                            onClick={onDelete}
                        >
                            <Trash2 className="size-4 text-destructive" />
                        </Button>
                    )}
                </div>
            </div>

            {(prescription.items ?? []).length > 0 && (
                <div className="space-y-1 border-t pt-2 text-xs">
                    {(prescription.items ?? []).map((item) => (
                        <div
                            key={item.id}
                            className="flex flex-wrap items-baseline justify-between gap-2"
                        >
                            <span className="font-medium">
                                {item.medicine_name}
                            </span>
                            <span className="text-muted-foreground">
                                {item.dose} · {item.frequency} · {item.duration}
                                {item.instructions
                                    ? ` (${item.instructions})`
                                    : ''}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

ConsultationsIndex.layout = {
    breadcrumbs: [{ title: 'Consultations', href: index() }],
};
