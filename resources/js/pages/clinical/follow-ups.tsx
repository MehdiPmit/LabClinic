import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    CalendarPlus,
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
import { FollowUpFormDialog } from '@/components/clinic/clinical-dialogs';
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
import { formatDate } from '@/lib/format';
import { destroy, index } from '@/routes/follow-ups';
import type { Consultation, FollowUp, Paginated, SelectOption } from '@/types';

type Filters = {
    search?: string | null;
    consultation_id?: string | number | null;
    status?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    followUps: Paginated<FollowUp>;
    filters: Filters;
    statuses: SelectOption[];
    consultations: Consultation[];
};

export default function FollowUpsIndex({
    followUps,
    filters,
    statuses,
    consultations,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<FollowUp | undefined>(undefined);
    const [pendingDelete, setPendingDelete] = useState<FollowUp | null>(null);

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const columns: ColumnDef<FollowUp>[] = [
        {
            id: 'patient',
            header: () => t('Patient'),
            cell: ({ row }) =>
                row.original.consultation?.appointment?.patient?.name ??
                `#${row.original.consultation_id}`,
        },
        {
            id: 'doctor',
            header: () => t('Doctor'),
            cell: ({ row }) =>
                row.original.consultation?.appointment?.doctor?.user?.name ??
                '—',
        },
        {
            accessorKey: 'visit_date',
            header: () => t('Visit date'),
            cell: ({ row }) => formatDate(row.original.visit_date),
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
            accessorKey: 'notes',
            header: () => t('Notes'),
            cell: ({ row }) => (
                <span className="line-clamp-2 max-w-xs text-sm text-muted-foreground">
                    {row.original.notes ?? '—'}
                </span>
            ),
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) => {
                const canUpdate = can('follow-up.update');
                const canDelete = can('follow-up.delete');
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
            <Head title={t('Follow-ups')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Follow-ups')}
                    description={t(
                        'Track scheduled post-consultation follow-up visits.',
                    )}
                    actions={
                        can('follow-up.create') ? (
                            <Button
                                onClick={() => {
                                    setEditing(undefined);
                                    setFormOpen(true);
                                }}
                            >
                                <Plus />
                                {t('Schedule follow-up')}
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
                    searchPlaceholder={t('Search notes or patient…')}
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
                        value={followUps.meta.per_page}
                        disabled={isLoading}
                        onChange={(perPage) =>
                            apply({ per_page: perPage, page: 1 }, true)
                        }
                    />
                </DataTableToolbar>

                <div className="space-y-4">
                    <DataTable
                        columns={columns}
                        data={followUps.data}
                        isLoading={isLoading}
                        emptyState={{
                            icon: CalendarPlus,
                            title: t('No follow-ups found'),
                            description: t(
                                'Schedule a follow-up from any completed consultation.',
                            ),
                        }}
                    />

                    <DataTablePagination
                        meta={followUps.meta}
                        disabled={isLoading}
                        onPageChange={(page) => apply({ page }, true)}
                    />
                </div>
            </div>

            <FollowUpFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                statuses={statuses}
                consultations={consultations}
                followUp={editing}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete follow-up?')}
                description={t('This follow-up visit will be removed.')}
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />
        </>
    );
}

FollowUpsIndex.layout = {
    breadcrumbs: [{ title: 'Follow-ups', href: index() }],
};
