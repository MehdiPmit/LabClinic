import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    CalendarClock,
    Pencil,
    Plus,
    Sparkles,
    Stethoscope,
    Trash2,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Combobox, type ComboboxOption } from '@/components/app/combobox';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { PageHeader } from '@/components/app/page-header';
import {
    DoctorLeaveFormDialog,
    DoctorScheduleFormDialog,
    DoctorSlotFormDialog,
    GenerateSlotsDialog,
} from '@/components/clinic/doctor-schedule-dialogs';
import { ClinicStatusBadge } from '@/components/clinic/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCan } from '@/hooks/use-can';
import {
    useDataTableFilters,
    type TableFilters,
} from '@/hooks/use-data-table-filters';
import { useTranslation } from '@/hooks/use-translation';
import { weekdayLabel } from '@/lib/datetime';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { destroy as destroyLeave } from '@/routes/doctor-leaves';
import { destroy as destroySchedule } from '@/routes/doctor-schedules';
import { destroy as destroySlot, index } from '@/routes/doctor-slots';
import { index as doctorsIndex } from '@/routes/doctors';
import type {
    Doctor,
    DoctorLeave,
    DoctorSchedule,
    DoctorSlot,
    Paginated,
    SelectOption,
} from '@/types';

type Filters = {
    doctor_id?: string | number | null;
    status?: string | null;
    from_date?: string | null;
    to_date?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    slots: Paginated<DoctorSlot>;
    filters: Filters;
    statuses: SelectOption[];
    doctors: Doctor[];
    schedules: DoctorSchedule[];
    leaves: DoctorLeave[];
};

function slotDurationMinutes(startsAt: string, endsAt: string): number | null {
    const start = new Date(startsAt).getTime();
    const end = new Date(endsAt).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
        return null;
    }

    return Math.round((end - start) / 60000);
}

export default function DoctorSlotsIndex({
    slots,
    filters,
    statuses,
    doctors,
    schedules,
    leaves,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const canManage = can('doctor.manage-schedule');

    const [activeTab, setActiveTab] = useState<
        'slots' | 'schedules' | 'leaves'
    >('slots');
    const [doctorFilter, setDoctorFilter] = useState(
        filters.doctor_id ? String(filters.doctor_id) : 'all',
    );
    const [statusFilter, setStatusFilter] = useState(filters.status ?? 'all');
    const [fromDate, setFromDate] = useState(filters.from_date ?? '');
    const [toDate, setToDate] = useState(filters.to_date ?? '');

    const [slotDialogOpen, setSlotDialogOpen] = useState(false);
    const [editingSlot, setEditingSlot] = useState<DoctorSlot | undefined>(
        undefined,
    );
    const [generateOpen, setGenerateOpen] = useState(false);

    const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<
        DoctorSchedule | undefined
    >(undefined);

    const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
    const [editingLeave, setEditingLeave] = useState<DoctorLeave | undefined>(
        undefined,
    );

    const [deleteTarget, setDeleteTarget] = useState<{
        type: 'slot' | 'schedule' | 'leave';
        id: number;
    } | null>(null);

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const doctorFilterOptions = useMemo<ComboboxOption[]>(
        () => [
            {
                value: 'all',
                label: t('All doctors'),
            },
            ...doctors.map((doctor) => ({
                value: String(doctor.id),
                label: doctor.user?.name ?? `#${doctor.id}`,
                description:
                    [doctor.department?.name, doctor.registration_no]
                        .filter(Boolean)
                        .join(' · ') ||
                    doctor.user?.email ||
                    undefined,
                keywords: [
                    doctor.user?.name,
                    doctor.user?.email,
                    doctor.department?.name,
                    doctor.registration_no,
                ]
                    .filter(Boolean)
                    .join(' '),
            })),
        ],
        [doctors, t],
    );

    const selectedDoctor = useMemo(
        () =>
            doctorFilter !== 'all'
                ? doctors.find((item) => String(item.id) === doctorFilter)
                : undefined,
        [doctors, doctorFilter],
    );

    const defaultDoctorId = doctorFilter !== 'all' ? doctorFilter : undefined;

    const hasActiveFilters =
        doctorFilter !== 'all' ||
        statusFilter !== 'all' ||
        fromDate !== '' ||
        toDate !== '';

    const clearFilters = () => {
        setDoctorFilter('all');
        setStatusFilter('all');
        setFromDate('');
        setToDate('');
        apply(
            {
                doctor_id: undefined,
                status: undefined,
                from_date: undefined,
                to_date: undefined,
                page: 1,
            },
            true,
        );
    };

    const slotColumns: ColumnDef<DoctorSlot>[] = [
        {
            id: 'doctor',
            header: () => t('Doctor'),
            cell: ({ row }) => (
                <div className="min-w-0">
                    <p className="truncate font-medium">
                        {row.original.doctor?.user?.name ??
                            `#${row.original.doctor_id}`}
                    </p>
                    {row.original.doctor?.department?.name && (
                        <p className="truncate text-xs text-muted-foreground">
                            {row.original.doctor.department.name}
                        </p>
                    )}
                </div>
            ),
        },
        {
            accessorKey: 'starts_at',
            header: () => t('Starts at'),
            cell: ({ row }) => formatDateTime(row.original.starts_at),
        },
        {
            accessorKey: 'ends_at',
            header: () => t('Ends at'),
            cell: ({ row }) => formatDateTime(row.original.ends_at),
        },
        {
            id: 'duration',
            header: () => t('Duration'),
            cell: ({ row }) => {
                const mins = slotDurationMinutes(
                    row.original.starts_at,
                    row.original.ends_at,
                );

                return mins !== null ? `${mins}m` : '—';
            },
        },
        {
            accessorKey: 'status',
            header: () => t('Status'),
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
            cell: ({ row }) =>
                canManage ? (
                    <div className="flex justify-end gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                                setEditingSlot(row.original);
                                setSlotDialogOpen(true);
                            }}
                            aria-label={t('Edit')}
                        >
                            <Pencil className="size-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                setDeleteTarget({
                                    type: 'slot',
                                    id: row.original.id,
                                })
                            }
                            aria-label={t('Delete')}
                        >
                            <Trash2 className="size-4 text-destructive" />
                        </Button>
                    </div>
                ) : null,
        },
    ];

    const scheduleColumns: ColumnDef<DoctorSchedule>[] = [
        {
            id: 'doctor',
            header: () => t('Doctor'),
            cell: ({ row }) => (
                <div className="min-w-0">
                    <p className="truncate font-medium">
                        {row.original.doctor?.user?.name ??
                            `#${row.original.doctor_id}`}
                    </p>
                    {row.original.doctor?.department?.name && (
                        <p className="truncate text-xs text-muted-foreground">
                            {row.original.doctor.department.name}
                        </p>
                    )}
                </div>
            ),
        },
        {
            accessorKey: 'weekday',
            header: () => t('Weekday'),
            cell: ({ row }) => t(weekdayLabel(row.original.weekday)),
        },
        {
            id: 'hours',
            header: () => t('Hours'),
            cell: ({ row }) =>
                `${row.original.start_time} – ${row.original.end_time}`,
        },
        {
            accessorKey: 'slot_minutes',
            header: () => t('Slot minutes'),
            cell: ({ row }) => `${row.original.slot_minutes}m`,
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) =>
                canManage ? (
                    <div className="flex justify-end gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                                setEditingSchedule(row.original);
                                setScheduleDialogOpen(true);
                            }}
                            aria-label={t('Edit')}
                        >
                            <Pencil className="size-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                setDeleteTarget({
                                    type: 'schedule',
                                    id: row.original.id,
                                })
                            }
                            aria-label={t('Delete')}
                        >
                            <Trash2 className="size-4 text-destructive" />
                        </Button>
                    </div>
                ) : null,
        },
    ];

    const leaveColumns: ColumnDef<DoctorLeave>[] = [
        {
            id: 'doctor',
            header: () => t('Doctor'),
            cell: ({ row }) => (
                <div className="min-w-0">
                    <p className="truncate font-medium">
                        {row.original.doctor?.user?.name ??
                            `#${row.original.doctor_id}`}
                    </p>
                    {row.original.doctor?.department?.name && (
                        <p className="truncate text-xs text-muted-foreground">
                            {row.original.doctor.department.name}
                        </p>
                    )}
                </div>
            ),
        },
        {
            accessorKey: 'starts_at',
            header: () => t('Starts at'),
            cell: ({ row }) => formatDateTime(row.original.starts_at),
        },
        {
            accessorKey: 'ends_at',
            header: () => t('Ends at'),
            cell: ({ row }) => formatDateTime(row.original.ends_at),
        },
        {
            accessorKey: 'reason',
            header: () => t('Reason'),
            cell: ({ row }) => row.original.reason ?? '—',
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) =>
                canManage ? (
                    <div className="flex justify-end gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                                setEditingLeave(row.original);
                                setLeaveDialogOpen(true);
                            }}
                            aria-label={t('Edit')}
                        >
                            <Pencil className="size-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                setDeleteTarget({
                                    type: 'leave',
                                    id: row.original.id,
                                })
                            }
                            aria-label={t('Delete')}
                        >
                            <Trash2 className="size-4 text-destructive" />
                        </Button>
                    </div>
                ) : null,
        },
    ];

    const confirmDelete = () => {
        if (!deleteTarget) {
            return;
        }
        const url =
            deleteTarget.type === 'slot'
                ? destroySlot.url(deleteTarget.id)
                : deleteTarget.type === 'schedule'
                  ? destroySchedule.url(deleteTarget.id)
                  : destroyLeave.url(deleteTarget.id);

        router.delete(url, {
            preserveScroll: true,
            onFinish: () => setDeleteTarget(null),
        });
    };

    return (
        <>
            <Head title={t('Schedules & Slots')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Schedules & Slots')}
                    description={t(
                        'Manage weekly doctor schedules, leaves and generated booking slots.',
                    )}
                    actions={
                        canManage ? (
                            <>
                                <Button
                                    variant="outline"
                                    onClick={() => setGenerateOpen(true)}
                                >
                                    <Sparkles />
                                    {t('Generate slots')}
                                </Button>
                                <Button
                                    onClick={() => {
                                        setEditingSlot(undefined);
                                        setSlotDialogOpen(true);
                                    }}
                                >
                                    <Plus />
                                    {t('New slot')}
                                </Button>
                            </>
                        ) : undefined
                    }
                />

                <div className="flex flex-wrap items-center gap-3">
                    <div className="w-64">
                        <Combobox
                            options={doctorFilterOptions}
                            value={doctorFilter}
                            onValueChange={(value) => {
                                setDoctorFilter(value);
                                apply(
                                    {
                                        doctor_id:
                                            value === 'all' ? undefined : value,
                                        page: 1,
                                    },
                                    true,
                                );
                            }}
                            placeholder={t('All doctors')}
                            searchPlaceholder={t(
                                'Search doctor or department…',
                            )}
                            emptyMessage={t('No doctors found.')}
                        />
                    </div>

                    <Select
                        value={statusFilter}
                        onValueChange={(value) => {
                            setStatusFilter(value);
                            apply(
                                {
                                    status: value === 'all' ? undefined : value,
                                    page: 1,
                                },
                                true,
                            );
                        }}
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder={t('All statuses')} />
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

                    <Input
                        type="date"
                        className="w-40"
                        value={fromDate}
                        onChange={(event) => {
                            const val = event.target.value;
                            setFromDate(val);
                            apply(
                                { from_date: val || undefined, page: 1 },
                                true,
                            );
                        }}
                        aria-label={t('From date')}
                    />

                    <Input
                        type="date"
                        className="w-40"
                        value={toDate}
                        onChange={(event) => {
                            const val = event.target.value;
                            setToDate(val);
                            apply({ to_date: val || undefined, page: 1 }, true);
                        }}
                        aria-label={t('To date')}
                    />

                    <DataTablePerPage
                        value={slots.meta.per_page}
                        disabled={isLoading}
                        onChange={(perPage) =>
                            apply({ per_page: perPage, page: 1 }, true)
                        }
                    />

                    {hasActiveFilters && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={clearFilters}
                        >
                            <X className="mr-1 size-4" />
                            {t('Clear')}
                        </Button>
                    )}
                </div>

                {selectedDoctor && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/70 bg-muted/20 p-3.5">
                        <div className="flex items-center gap-3">
                            <div className="flex size-9 items-center justify-center rounded-md border bg-background">
                                <Stethoscope className="size-4 text-muted-foreground" />
                            </div>
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className="font-medium">
                                        {selectedDoctor.user?.name ??
                                            `#${selectedDoctor.id}`}
                                    </p>
                                    {selectedDoctor.department && (
                                        <Badge variant="outline">
                                            {selectedDoctor.department.name}
                                        </Badge>
                                    )}
                                    <ClinicStatusBadge
                                        status={selectedDoctor.status}
                                        label={selectedDoctor.status_label}
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    {[
                                        selectedDoctor.registration_no,
                                        `${t('Visit fee')}: ${formatCurrency(selectedDoctor.visit_fee)}`,
                                        `${schedules.length} ${t('weekly shift(s)')}`,
                                        `${leaves.length} ${t('leave(s)')}`,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </p>
                            </div>
                        </div>

                        {canManage && (
                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                        setEditingSchedule(undefined);
                                        setScheduleDialogOpen(true);
                                    }}
                                >
                                    <Plus className="mr-1 size-3.5" />
                                    {t('Add shift')}
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                        setEditingLeave(undefined);
                                        setLeaveDialogOpen(true);
                                    }}
                                >
                                    <Plus className="mr-1 size-3.5" />
                                    {t('Record leave')}
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => setGenerateOpen(true)}
                                >
                                    <Sparkles className="mr-1 size-3.5" />
                                    {t('Generate slots')}
                                </Button>
                            </div>
                        )}
                    </div>
                )}

                <Tabs
                    value={activeTab}
                    onValueChange={(value) =>
                        setActiveTab(value as 'slots' | 'schedules' | 'leaves')
                    }
                    className="space-y-4"
                >
                    <TabsList>
                        <TabsTrigger value="slots">
                            {t('Slots')} ({slots.meta.total})
                        </TabsTrigger>
                        <TabsTrigger value="schedules">
                            {t('Weekly schedules')} ({schedules.length})
                        </TabsTrigger>
                        <TabsTrigger value="leaves">
                            {t('Leaves')} ({leaves.length})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="slots" className="space-y-4">
                        <DataTable
                            columns={slotColumns}
                            data={slots.data}
                            isLoading={isLoading}
                            emptyState={{
                                icon: CalendarClock,
                                title: t('No slots found'),
                                description: t(
                                    'Generate slots from weekly schedules or add a manual slot.',
                                ),
                            }}
                        />
                        <DataTablePagination
                            meta={slots.meta}
                            disabled={isLoading}
                            onPageChange={(page) => apply({ page }, true)}
                        />
                    </TabsContent>

                    <TabsContent value="schedules" className="space-y-4">
                        {canManage && (
                            <div className="flex justify-end">
                                <Button
                                    size="sm"
                                    onClick={() => {
                                        setEditingSchedule(undefined);
                                        setScheduleDialogOpen(true);
                                    }}
                                >
                                    <Plus />
                                    {t('New schedule')}
                                </Button>
                            </div>
                        )}
                        <DataTable
                            columns={scheduleColumns}
                            data={schedules}
                            emptyState={{
                                icon: CalendarClock,
                                title: t('No schedules found'),
                                description: t(
                                    'Add a weekly schedule to enable automatic slot generation.',
                                ),
                            }}
                        />
                    </TabsContent>

                    <TabsContent value="leaves" className="space-y-4">
                        {canManage && (
                            <div className="flex justify-end">
                                <Button
                                    size="sm"
                                    onClick={() => {
                                        setEditingLeave(undefined);
                                        setLeaveDialogOpen(true);
                                    }}
                                >
                                    <Plus />
                                    {t('Record doctor leave')}
                                </Button>
                            </div>
                        )}
                        <DataTable
                            columns={leaveColumns}
                            data={leaves}
                            emptyState={{
                                icon: CalendarClock,
                                title: t('No leaves recorded'),
                                description: t(
                                    'Doctor leave windows prevent conflicting slot generation.',
                                ),
                            }}
                        />
                    </TabsContent>
                </Tabs>
            </div>

            <DoctorSlotFormDialog
                open={slotDialogOpen}
                onOpenChange={setSlotDialogOpen}
                doctors={doctors}
                statuses={statuses}
                slot={editingSlot}
                defaultDoctorId={defaultDoctorId}
            />

            <GenerateSlotsDialog
                open={generateOpen}
                onOpenChange={setGenerateOpen}
                doctors={doctors}
                schedules={schedules}
                defaultDoctorId={defaultDoctorId}
            />

            <DoctorScheduleFormDialog
                open={scheduleDialogOpen}
                onOpenChange={setScheduleDialogOpen}
                doctors={doctors}
                schedule={editingSchedule}
                defaultDoctorId={defaultDoctorId}
            />

            <DoctorLeaveFormDialog
                open={leaveDialogOpen}
                onOpenChange={setLeaveDialogOpen}
                doctors={doctors}
                leave={editingLeave}
                defaultDoctorId={defaultDoctorId}
            />

            <ConfirmDialog
                open={deleteTarget !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeleteTarget(null);
                    }
                }}
                title={t('Confirm deletion')}
                description={t('This record will be permanently deleted.')}
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />
        </>
    );
}

DoctorSlotsIndex.layout = {
    breadcrumbs: [
        { title: 'Doctors', href: doctorsIndex() },
        { title: 'Schedules & Slots', href: index() },
    ],
};
