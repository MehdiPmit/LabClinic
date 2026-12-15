import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { AlarmClock, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { PageHeader } from '@/components/app/page-header';
import { MedicationScheduleFormDialog } from '@/components/clinic/medication-schedule-dialog';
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
import { formatDate } from '@/lib/format';
import { destroy, index } from '@/routes/medication-schedules';
import type {
    MedicationSchedule,
    Paginated,
    PrescriptionItem,
    SelectOption,
} from '@/types';

type Filters = {
    search?: string | null;
    prescription_item_id?: string | number | null;
    status?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    schedules: Paginated<MedicationSchedule>;
    filters: Filters;
    statuses: SelectOption[];
    prescriptionItems: PrescriptionItem[];
};

export default function MedicationSchedulesIndex({
    schedules,
    filters,
    statuses,
    prescriptionItems,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<MedicationSchedule | undefined>(
        undefined,
    );
    const [pendingDelete, setPendingDelete] =
        useState<MedicationSchedule | null>(null);

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const columns: ColumnDef<MedicationSchedule>[] = [
        {
            id: 'medicine',
            header: () => t('Medicine & Rx'),
            cell: ({ row }) => {
                const item = row.original.prescription_item;
                return (
                    <div className="space-y-0.5">
                        <div className="font-medium">
                            {item?.medicine_name ??
                                `#${row.original.prescription_item_id}`}
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {item?.prescription?.prescription_no ?? '—'}
                            {item?.dose ? ` · ${item.dose}` : ''}
                        </div>
                    </div>
                );
            },
        },
        {
            id: 'patient',
            header: () => t('Patient'),
            cell: ({ row }) =>
                row.original.prescription_item?.prescription?.consultation
                    ?.appointment?.patient?.name ?? '—',
        },
        {
            id: 'dates',
            header: () => t('Schedule dates'),
            cell: ({ row }) => (
                <span className="text-sm">
                    {formatDate(row.original.start_date)} —{' '}
                    {formatDate(row.original.end_date)}
                </span>
            ),
        },
        {
            id: 'times',
            header: () => t('Taking times'),
            cell: ({ row }) => (
                <div className="flex flex-wrap gap-1">
                    {(row.original.times ?? []).map((mt) => (
                        <Badge key={mt.id} variant="outline">
                            {mt.taking_time.slice(0, 5)}
                        </Badge>
                    ))}
                </div>
            ),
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
            cell: ({ row }) => {
                const canUpdate = can('medication-schedule.update');
                const canDelete = can('medication-schedule.delete');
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
        router.delete(destroy.url(pendingDelete.id), {
            preserveScroll: true,
            onFinish: () => setPendingDelete(null),
        });
    };

    return (
        <>
            <Head title={t('Medication Schedules')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Medication Schedules')}
                    description={t(
                        'Configure daily dosing times tied to prescribed medications for automated SMS reminders.',
                    )}
                    actions={
                        can('medication-schedule.create') ? (
                            <Button
                                onClick={() => {
                                    setEditing(undefined);
                                    setFormOpen(true);
                                }}
                            >
                                <Plus />
                                {t('New schedule')}
                            </Button>
                        ) : undefined
                    }
                />

                <DataTableToolbar
                    searchValue={search}
                    onSearchChange={(value) => {
                        setSearch(value);
                        apply({ search: value, page: 1 });
                    }}
                    searchPlaceholder={t('Search medicine, Rx or patient…')}
                >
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

                    <DataTablePerPage
                        value={schedules.meta.per_page}
                        disabled={isLoading}
                        onChange={(perPage) =>
                            apply({ per_page: perPage, page: 1 }, true)
                        }
                    />
                </DataTableToolbar>

                <div className="space-y-4">
                    <DataTable
                        columns={columns}
                        data={schedules.data}
                        isLoading={isLoading}
                        emptyState={{
                            icon: AlarmClock,
                            title: t('No medication schedules found'),
                            description: t(
                                'Create a dosing schedule from any prescription item.',
                            ),
                        }}
                    />

                    <DataTablePagination
                        meta={schedules.meta}
                        disabled={isLoading}
                        onPageChange={(page) => apply({ page }, true)}
                    />
                </div>
            </div>

            <MedicationScheduleFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                statuses={statuses}
                prescriptionItems={prescriptionItems}
                schedule={editing}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete medication schedule?')}
                description={
                    pendingDelete
                        ? t(
                              'The dosing schedule for :name will be permanently removed.',
                              {
                                  name:
                                      pendingDelete.prescription_item
                                          ?.medicine_name ??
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

MedicationSchedulesIndex.layout = {
    breadcrumbs: [{ title: 'Medication Schedules', href: index() }],
};
