import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef, SortingState } from '@tanstack/react-table';
import {
    CalendarCheck2,
    CalendarPlus,
    Check,
    Copy,
    HeartPulse,
    Plus,
    Receipt,
    Stethoscope,
    UserPlus,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTableColumnHeader } from '@/components/app/data-table/data-table-column-header';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { DataTableViewControls } from '@/components/app/data-table/data-table-view-controls';
import { PageHeader } from '@/components/app/page-header';
import { StatCard } from '@/components/app/stat-card';
import { PatientDetailsSheet } from '@/components/patient/patient-details-sheet';
import { PatientFormDialog } from '@/components/patient/patient-form-dialog';
import { PatientRowActions } from '@/components/patient/patient-row-actions';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useCan } from '@/hooks/use-can';
import { useClipboard } from '@/hooks/use-clipboard';
import {
    useDataTableFilters,
    type TableFilters,
} from '@/hooks/use-data-table-filters';
import { useTablePreferences } from '@/hooks/use-table-preferences';
import { useTranslation } from '@/hooks/use-translation';
import { formatCurrency, formatDate, formatNumber } from '@/lib/format';
import { index as appointmentsIndex } from '@/routes/appointments';
import { index as billsIndex } from '@/routes/bills';
import { destroy, index } from '@/routes/patients';
import type { Paginated, Patient, PatientDeskStats, User } from '@/types';

type Filters = {
    search?: string | null;
    blood_group?: string | null;
    order_by?: string | null;
    order_direction?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Option = {
    value: string;
    label: string;
};

type Props = {
    patients: Paginated<Patient>;
    filters: Filters;
    stats?: PatientDeskStats;
    suggestedPatientNo?: string;
    bloodGroups: Option[];
    users: User[];
    potentialMatches?: Patient[];
};

function initialsFor(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

export default function PatientsIndex({
    patients,
    filters,
    stats,
    suggestedPatientNo,
    bloodGroups,
    users,
    potentialMatches = [],
}: Props) {
    const can = useCan();
    const { t } = useTranslation();
    const [copiedPhone, copyPhone] = useClipboard();

    const [search, setSearch] = useState(filters.search ?? '');
    const [bloodGroup, setBloodGroup] = useState(filters.blood_group ?? 'all');
    const [pendingDelete, setPendingDelete] = useState<Patient | null>(null);
    const [detailsPatient, setDetailsPatient] = useState<Patient | null>(null);
    const [formOpen, setFormOpen] = useState(false);
    const [editingPatient, setEditingPatient] = useState<Patient | null>(null);

    const openCreate = () => {
        setEditingPatient(null);
        setFormOpen(true);
    };

    const openEdit = (patient: Patient) => {
        setEditingPatient(patient);
        setFormOpen(true);
    };

    const { apply, replace, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const tablePreferences = useTablePreferences('patients');

    const savedViewFilters = {
        search: search || undefined,
        blood_group: bloodGroup === 'all' ? undefined : bloodGroup,
        order_by: filters.order_by ?? undefined,
        order_direction: filters.order_direction ?? undefined,
    };

    const applySavedView = (
        next: Record<string, string | number | boolean | null | undefined>,
    ) => {
        setSearch(typeof next.search === 'string' ? next.search : '');
        setBloodGroup(
            typeof next.blood_group === 'string' ? next.blood_group : 'all',
        );
        replace(next);
    };

    const sorting: SortingState = filters.order_by
        ? [{ id: filters.order_by, desc: filters.order_direction !== 'asc' }]
        : [];

    const handleSortingChange = (next: SortingState) => {
        const [first] = next;

        apply(
            {
                order_by: first?.id ?? 'created_at',
                order_direction: first?.desc ? 'desc' : 'asc',
                page: 1,
            },
            true,
        );
    };

    const columns: ColumnDef<Patient>[] = [
        {
            accessorKey: 'patient_no',
            enableSorting: true,
            meta: { label: t('Patient number') },
            header: ({ column }) => (
                <DataTableColumnHeader
                    column={column}
                    title={t('Patient number')}
                />
            ),
            cell: ({ row }) => (
                <Badge variant="outline" className="font-mono">
                    {row.original.patient_no}
                </Badge>
            ),
        },
        {
            accessorKey: 'name',
            enableSorting: true,
            meta: { label: t('Patient') },
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={t('Patient')} />
            ),
            cell: ({ row }) => {
                const patient = row.original;
                const isCopied = copiedPhone === patient.phone;

                return (
                    <div className="flex min-w-0 items-center gap-3">
                        <Avatar className="size-8 shrink-0">
                            <AvatarFallback className="text-xs font-medium">
                                {initialsFor(patient.name) || 'P'}
                            </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <p className="truncate font-medium">
                                    {patient.name}
                                </p>
                                {patient.blood_group && (
                                    <Badge
                                        variant="secondary"
                                        className="px-1.5 py-0 text-[10px]"
                                    >
                                        {patient.blood_group}
                                    </Badge>
                                )}
                            </div>
                            <div
                                className="flex items-center gap-1.5 text-xs text-muted-foreground"
                                onClick={(event) => event.stopPropagation()}
                            >
                                <span className="truncate font-mono">
                                    {patient.phone}
                                </span>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="size-5 text-muted-foreground hover:text-foreground"
                                    onClick={() =>
                                        void copyPhone(patient.phone)
                                    }
                                    title={
                                        isCopied
                                            ? t('Copied')
                                            : t('Copy phone number')
                                    }
                                    aria-label={t('Copy phone number')}
                                >
                                    {isCopied ? (
                                        <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                                    ) : (
                                        <Copy className="size-3" />
                                    )}
                                </Button>
                                {isCopied && (
                                    <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                                        {t('Copied')}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: 'reported_age',
            enableSorting: false,
            meta: { label: t('Age') },
            header: () => t('Age'),
            cell: ({ row }) =>
                row.original.reported_age !== null ? (
                    <span className="text-sm">
                        {row.original.reported_age} {t('yrs')}
                    </span>
                ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                ),
        },
        {
            id: 'activity',
            enableSorting: false,
            meta: { label: t('Activity') },
            header: () => t('Activity'),
            cell: ({ row }) => {
                const visits = row.original.appointments_count ?? 0;
                const bills = row.original.bills_count ?? 0;

                return (
                    <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline" className="text-xs">
                            {visits} {t('Visits')}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                            {bills} {t('Bills')}
                        </Badge>
                    </div>
                );
            },
        },
        {
            id: 'total_paid',
            enableSorting: false,
            meta: { label: t('Total paid') },
            header: () => t('Total paid'),
            cell: ({ row }) => (
                <span className="font-medium tabular-nums">
                    {formatCurrency(row.original.total_paid ?? 0)}
                </span>
            ),
        },
        {
            accessorKey: 'created_at',
            enableSorting: true,
            meta: { label: t('Registered') },
            header: ({ column }) => (
                <DataTableColumnHeader
                    column={column}
                    title={t('Registered')}
                />
            ),
            cell: ({ row }) => (
                <span className="text-sm text-muted-foreground">
                    {formatDate(row.original.created_at)}
                </span>
            ),
        },
        {
            id: 'actions',
            enableSorting: false,
            enableHiding: false,
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) => (
                <div
                    className="flex items-center justify-end gap-1"
                    onClick={(event) => event.stopPropagation()}
                >
                    {can('appointment.create') && (
                        <Button
                            variant="ghost"
                            size="icon"
                            asChild
                            title={t('Book serial')}
                        >
                            <Link
                                href={appointmentsIndex({
                                    query: { patient_id: row.original.id },
                                })}
                                aria-label={t('Book serial')}
                            >
                                <CalendarPlus className="size-4" />
                            </Link>
                        </Button>
                    )}
                    {can('bill.create') && (
                        <Button
                            variant="ghost"
                            size="icon"
                            asChild
                            title={t('Create bill')}
                        >
                            <Link
                                href={billsIndex({
                                    query: { patient_id: row.original.id },
                                })}
                                aria-label={t('Create bill')}
                            >
                                <Receipt className="size-4" />
                            </Link>
                        </Button>
                    )}
                    <PatientRowActions
                        patient={row.original}
                        onEdit={openEdit}
                        onDelete={setPendingDelete}
                    />
                </div>
            ),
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

    const emptyAction = can('patient.create') ? (
        <Button onClick={openCreate}>
            <Plus />
            {t('New patient')}
        </Button>
    ) : undefined;

    return (
        <>
            <Head title={t('Patients')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Patients')}
                    description={t(
                        'Register patients, search records, track visits & billing activity, and jump straight to booking or invoicing.',
                    )}
                    actions={
                        can('patient.create') ? (
                            <Button onClick={openCreate}>
                                <Plus />
                                {t('New patient')}
                            </Button>
                        ) : undefined
                    }
                />

                {stats && (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            label={t('Total patients')}
                            value={formatNumber(stats.total_patients)}
                            description={t('All registered patient files')}
                            icon={Users}
                        />
                        <StatCard
                            label={t('Registered today')}
                            value={formatNumber(stats.today_registered)}
                            description={t('New walk-ins & registrations')}
                            icon={UserPlus}
                        />
                        <StatCard
                            label={t('This month')}
                            value={formatNumber(stats.this_month)}
                            description={t('New patients in current month')}
                            icon={CalendarCheck2}
                        />
                        <StatCard
                            label={t('With consultations')}
                            value={formatNumber(stats.with_consultations)}
                            description={t('Patients with clinical visits')}
                            icon={Stethoscope}
                        />
                    </div>
                )}

                <DataTableToolbar
                    searchValue={search}
                    onSearchChange={(value) => {
                        setSearch(value);
                        apply({ search: value, page: 1 });
                    }}
                    searchPlaceholder={t(
                        'Search by patient number, name or phone…',
                    )}
                >
                    <Select
                        value={bloodGroup}
                        onValueChange={(value) => {
                            setBloodGroup(value);
                            apply(
                                {
                                    blood_group:
                                        value === 'all' ? undefined : value,
                                    page: 1,
                                },
                                true,
                            );
                        }}
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder={t('All blood groups')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('All blood groups')}
                            </SelectItem>
                            {bloodGroups.map((group) => (
                                <SelectItem
                                    key={group.value}
                                    value={group.value}
                                >
                                    {group.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <DataTableViewControls
                        preferences={tablePreferences}
                        columns={columns}
                        filters={savedViewFilters}
                        onApplyView={applySavedView}
                        disabled={isLoading}
                    />

                    <DataTablePerPage
                        value={patients.meta.per_page}
                        disabled={isLoading}
                        onChange={(perPage) =>
                            apply({ per_page: perPage, page: 1 }, true)
                        }
                    />
                </DataTableToolbar>

                <div className="space-y-4">
                    <DataTable
                        columns={columns}
                        data={patients.data}
                        isLoading={isLoading}
                        sorting={sorting}
                        onSortingChange={handleSortingChange}
                        onRowClick={setDetailsPatient}
                        density={tablePreferences.density}
                        columnVisibility={tablePreferences.columnVisibility}
                        onColumnVisibilityChange={
                            tablePreferences.setColumnVisibility
                        }
                        stickyHeader={tablePreferences.stickyHeader}
                        emptyState={{
                            icon: HeartPulse,
                            title: t('No patients found'),
                            description: t(
                                'Try adjusting your search or filters, or register a new patient.',
                            ),
                            action: emptyAction,
                        }}
                    />

                    <DataTablePagination
                        meta={patients.meta}
                        disabled={isLoading}
                        onPageChange={(page) => apply({ page }, true)}
                    />
                </div>
            </div>

            <PatientDetailsSheet
                patient={detailsPatient}
                onOpenChange={(open) => {
                    if (!open) {
                        setDetailsPatient(null);
                    }
                }}
                onEdit={(patient) => {
                    setDetailsPatient(null);
                    openEdit(patient);
                }}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete patient?')}
                description={
                    pendingDelete
                        ? t(
                              ':name will be permanently deleted. This cannot be undone.',
                              { name: pendingDelete.name },
                          )
                        : undefined
                }
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />

            <PatientFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                bloodGroups={bloodGroups}
                users={users}
                patient={editingPatient ?? undefined}
                suggestedPatientNo={suggestedPatientNo}
                potentialMatches={potentialMatches}
            />
        </>
    );
}

PatientsIndex.layout = {
    breadcrumbs: [{ title: 'Patients', href: index() }],
};
