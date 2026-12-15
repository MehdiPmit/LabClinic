import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef, SortingState } from '@tanstack/react-table';
import {
    CalendarClock,
    MoreHorizontal,
    Pencil,
    Plus,
    Stethoscope,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTableColumnHeader } from '@/components/app/data-table/data-table-column-header';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { PageHeader } from '@/components/app/page-header';
import { DoctorFormDialog } from '@/components/clinic/doctor-form-dialog';
import { ClinicStatusBadge } from '@/components/clinic/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { useCan } from '@/hooks/use-can';
import {
    useDataTableFilters,
    type TableFilters,
} from '@/hooks/use-data-table-filters';
import { useTranslation } from '@/hooks/use-translation';
import { weekdayLabel } from '@/lib/datetime';
import { formatCurrency } from '@/lib/format';
import { index as slotsIndex } from '@/routes/doctor-slots';
import { destroy, index } from '@/routes/doctors';
import type { Department, Doctor, Paginated, SelectOption } from '@/types';

type Filters = {
    search?: string | null;
    department_id?: string | number | null;
    status?: string | null;
    order_by?: string | null;
    order_direction?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    doctors: Paginated<Doctor>;
    filters: Filters;
    statuses: SelectOption[];
    departments: Department[];
};

export default function DoctorsIndex({
    doctors,
    filters,
    statuses,
    departments,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const [search, setSearch] = useState(filters.search ?? '');
    const [departmentId, setDepartmentId] = useState(
        filters.department_id ? String(filters.department_id) : 'all',
    );
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Doctor | undefined>(undefined);
    const [pendingDelete, setPendingDelete] = useState<Doctor | null>(null);

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const sorting: SortingState = filters.order_by
        ? [{ id: filters.order_by, desc: filters.order_direction !== 'asc' }]
        : [];

    const columns: ColumnDef<Doctor>[] = [
        {
            id: 'doctor',
            enableSorting: false,
            header: () => t('Doctor'),
            cell: ({ row }) => (
                <div className="min-w-0">
                    <p className="truncate font-medium">
                        {row.original.user?.name ?? `#${row.original.id}`}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                        {row.original.user?.email}
                    </p>
                </div>
            ),
        },
        {
            id: 'department',
            enableSorting: false,
            header: () => t('Department'),
            cell: ({ row }) =>
                row.original.department ? (
                    <Badge variant="outline">
                        {row.original.department.name}
                    </Badge>
                ) : (
                    '—'
                ),
        },
        {
            accessorKey: 'registration_no',
            enableSorting: true,
            header: ({ column }) => (
                <DataTableColumnHeader
                    column={column}
                    title={t('Registration no.')}
                />
            ),
            cell: ({ row }) => row.original.registration_no ?? '—',
        },
        {
            accessorKey: 'visit_fee',
            enableSorting: true,
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={t('Visit fee')} />
            ),
            cell: ({ row }) => formatCurrency(row.original.visit_fee),
        },
        {
            id: 'schedules',
            enableSorting: false,
            header: () => t('Weekly schedule'),
            cell: ({ row }) => {
                const schedules = row.original.schedules ?? [];
                if (schedules.length === 0) {
                    return (
                        <span className="text-xs text-muted-foreground">
                            {t('Not configured')}
                        </span>
                    );
                }

                const uniqueDays = Array.from(
                    new Set(schedules.map((item) => item.weekday)),
                ).sort((a, b) => a - b);

                return (
                    <div className="flex flex-wrap items-center gap-1">
                        {uniqueDays.map((day) => (
                            <Badge
                                key={day}
                                variant="secondary"
                                className="px-1.5 py-0 text-xs font-normal"
                            >
                                {t(weekdayLabel(day)).slice(0, 3)}
                            </Badge>
                        ))}
                    </div>
                );
            },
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
            enableSorting: false,
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) => {
                const canUpdate = can('doctor.update');
                const canDelete = can('doctor.delete');
                const canViewSlots =
                    can('doctor.view') || can('doctor.manage-schedule');

                if (!canUpdate && !canDelete && !canViewSlots) {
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
                                        {t('Edit setup')}
                                    </DropdownMenuItem>
                                )}
                                {canViewSlots && (
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href={slotsIndex({
                                                query: {
                                                    doctor_id: row.original.id,
                                                },
                                            })}
                                        >
                                            <CalendarClock className="mr-2 size-4" />
                                            {t('Manage slots')}
                                        </Link>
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
        router.delete(destroy.url(pendingDelete.id), {
            preserveScroll: true,
            onFinish: () => setPendingDelete(null),
        });
    };

    return (
        <>
            <Head title={t('Doctors')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Doctors')}
                    description={t(
                        'Manage doctor accounts, departments, consultation fees and weekly schedules.',
                    )}
                    actions={
                        <>
                            {(can('doctor.view') ||
                                can('doctor.manage-schedule')) && (
                                <Button variant="outline" asChild>
                                    <Link href={slotsIndex()}>
                                        <CalendarClock />
                                        {t('Schedules & Slots')}
                                    </Link>
                                </Button>
                            )}
                            {can('doctor.create') && (
                                <Button
                                    onClick={() => {
                                        setEditing(undefined);
                                        setFormOpen(true);
                                    }}
                                >
                                    <Plus />
                                    {t('New doctor')}
                                </Button>
                            )}
                        </>
                    }
                />

                <DataTableToolbar
                    searchValue={search}
                    onSearchChange={(value) => {
                        setSearch(value);
                        apply({ search: value, page: 1 });
                    }}
                    searchPlaceholder={t(
                        'Search by doctor name or registration…',
                    )}
                >
                    <Select
                        value={departmentId}
                        onValueChange={(value) => {
                            setDepartmentId(value);
                            apply(
                                {
                                    department_id:
                                        value === 'all' ? undefined : value,
                                    page: 1,
                                },
                                true,
                            );
                        }}
                    >
                        <SelectTrigger className="w-44">
                            <SelectValue placeholder={t('All departments')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('All departments')}
                            </SelectItem>
                            {departments.map((department) => (
                                <SelectItem
                                    key={department.id}
                                    value={String(department.id)}
                                >
                                    {department.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={status}
                        onValueChange={(value) => {
                            setStatus(value);
                            apply(
                                {
                                    status: value === 'all' ? undefined : value,
                                    page: 1,
                                },
                                true,
                            );
                        }}
                    >
                        <SelectTrigger className="w-36">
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

                    <DataTablePerPage
                        value={doctors.meta.per_page}
                        disabled={isLoading}
                        onChange={(perPage) =>
                            apply({ per_page: perPage, page: 1 }, true)
                        }
                    />
                </DataTableToolbar>

                <div className="space-y-4">
                    <DataTable
                        columns={columns}
                        data={doctors.data}
                        isLoading={isLoading}
                        sorting={sorting}
                        onSortingChange={(next) => {
                            const [first] = next;
                            apply(
                                {
                                    order_by: first?.id ?? 'created_at',
                                    order_direction: first?.desc
                                        ? 'desc'
                                        : 'asc',
                                    page: 1,
                                },
                                true,
                            );
                        }}
                        emptyState={{
                            icon: Stethoscope,
                            title: t('No doctors found'),
                            description: t(
                                'Add a doctor profile to start scheduling appointments.',
                            ),
                        }}
                    />

                    <DataTablePagination
                        meta={doctors.meta}
                        disabled={isLoading}
                        onPageChange={(page) => apply({ page }, true)}
                    />
                </div>
            </div>

            <DoctorFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                statuses={statuses}
                departments={departments}
                doctor={editing}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete doctor?')}
                description={
                    pendingDelete
                        ? t(
                              ':name will be permanently deleted. This cannot be undone.',
                              {
                                  name:
                                      pendingDelete.user?.name ??
                                      `#${pendingDelete.id}`,
                              },
                          )
                        : undefined
                }
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />
        </>
    );
}

DoctorsIndex.layout = {
    breadcrumbs: [{ title: 'Doctors', href: index() }],
};
