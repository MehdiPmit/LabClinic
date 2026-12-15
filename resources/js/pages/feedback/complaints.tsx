import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    MessageSquareWarning,
    MoreHorizontal,
    Pencil,
    Plus,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { PageHeader } from '@/components/app/page-header';
import { ComplaintFormDialog } from '@/components/clinic/feedback-dialogs';
import { ClinicStatusBadge } from '@/components/clinic/status-badge';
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
import { formatDateTime } from '@/lib/format';
import { destroy, index } from '@/routes/complaints';
import type { Appointment, Complaint, Paginated, SelectOption } from '@/types';

type Filters = {
    search?: string | null;
    status?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    complaints: Paginated<Complaint>;
    filters: Filters;
    statuses: SelectOption[];
    appointments: Appointment[];
};

export default function ComplaintsIndex({
    complaints,
    filters,
    statuses,
    appointments,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Complaint | undefined>(undefined);
    const [pendingDelete, setPendingDelete] = useState<Complaint | null>(null);

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const canUpdate = can('complaint.update') || can('complaint.resolve');
    const canDelete = can('complaint.delete');

    const columns: ColumnDef<Complaint>[] = [
        {
            id: 'patient',
            header: () => t('Patient & Visit'),
            cell: ({ row }) => (
                <div>
                    <div className="font-medium">
                        {row.original.appointment?.patient?.name ??
                            `Appt #${row.original.appointment_id}`}
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {row.original.appointment?.doctor?.user?.name ?? ''}
                    </div>
                </div>
            ),
        },
        {
            accessorKey: 'message',
            header: () => t('Complaint'),
            cell: ({ row }) => (
                <span className="line-clamp-2 max-w-sm text-sm">
                    {row.original.message}
                </span>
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
            id: 'resolution',
            header: () => t('Handler & Response'),
            cell: ({ row }) => (
                <div className="max-w-xs space-y-0.5 text-xs text-muted-foreground">
                    {row.original.handler && (
                        <div className="font-medium text-foreground">
                            {row.original.handler.name}
                        </div>
                    )}
                    <div className="line-clamp-2">
                        {row.original.response ?? '—'}
                    </div>
                </div>
            ),
        },
        {
            accessorKey: 'resolved_at',
            header: () => t('Resolved at'),
            cell: ({ row }) => formatDateTime(row.original.resolved_at),
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) => {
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
                                        {t('Handle / Resolve')}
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
            <Head title={t('Complaints')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Complaints')}
                    description={t(
                        'Log, assign and resolve patient complaints linked to appointments.',
                    )}
                    actions={
                        can('complaint.create') ? (
                            <Button
                                onClick={() => {
                                    setEditing(undefined);
                                    setFormOpen(true);
                                }}
                            >
                                <Plus />
                                {t('Log complaint')}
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
                    searchPlaceholder={t(
                        'Search complaint message or patient…',
                    )}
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
                        value={complaints.meta.per_page}
                        disabled={isLoading}
                        onChange={(perPage) =>
                            apply({ per_page: perPage, page: 1 }, true)
                        }
                    />
                </DataTableToolbar>

                <div className="space-y-4">
                    <DataTable
                        columns={columns}
                        data={complaints.data}
                        isLoading={isLoading}
                        emptyState={{
                            icon: MessageSquareWarning,
                            title: t('No complaints found'),
                            description: t(
                                'Logged service complaints and resolutions will appear here.',
                            ),
                        }}
                    />

                    <DataTablePagination
                        meta={complaints.meta}
                        disabled={isLoading}
                        onPageChange={(page) => apply({ page }, true)}
                    />
                </div>
            </div>

            <ComplaintFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                appointments={appointments}
                statuses={statuses}
                complaint={editing}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete complaint?')}
                description={t(
                    'This complaint record will be permanently deleted.',
                )}
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />
        </>
    );
}

ComplaintsIndex.layout = {
    breadcrumbs: [{ title: 'Complaints', href: index() }],
};
