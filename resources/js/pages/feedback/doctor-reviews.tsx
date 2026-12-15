import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { PageHeader } from '@/components/app/page-header';
import { DoctorReviewFormDialog } from '@/components/clinic/feedback-dialogs';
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
import { formatDateTime } from '@/lib/format';
import { destroy, index } from '@/routes/doctor-reviews';
import type {
    Appointment,
    DoctorReview,
    Paginated,
    SelectOption,
} from '@/types';

type Filters = {
    search?: string | null;
    status?: string | null;
    rating?: string | number | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    reviews: Paginated<DoctorReview>;
    filters: Filters;
    statuses: SelectOption[];
    appointments: Appointment[];
};

export default function DoctorReviewsIndex({
    reviews,
    filters,
    statuses,
    appointments,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<DoctorReview | undefined>(undefined);
    const [pendingDelete, setPendingDelete] = useState<DoctorReview | null>(
        null,
    );

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const canUpdate =
        can('doctor-review.update') || can('doctor-review.moderate');
    const canDelete = can('doctor-review.delete');

    const columns: ColumnDef<DoctorReview>[] = [
        {
            id: 'doctor',
            header: () => t('Doctor'),
            cell: ({ row }) => (
                <div>
                    <div className="font-medium">
                        {row.original.appointment?.doctor?.user?.name ?? '—'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {row.original.appointment?.doctor?.department?.name ??
                            ''}
                    </div>
                </div>
            ),
        },
        {
            id: 'patient',
            header: () => t('Patient'),
            cell: ({ row }) =>
                row.original.appointment?.patient?.name ??
                `Appt #${row.original.appointment_id}`,
        },
        {
            accessorKey: 'rating',
            header: () => t('Rating'),
            cell: ({ row }) => (
                <Badge variant="outline">{row.original.rating} / 5 ★</Badge>
            ),
        },
        {
            accessorKey: 'comment',
            header: () => t('Comment'),
            cell: ({ row }) => (
                <span className="line-clamp-2 max-w-md text-sm text-muted-foreground">
                    {row.original.comment ?? '—'}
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
            accessorKey: 'created_at',
            header: () => t('Submitted'),
            cell: ({ row }) => formatDateTime(row.original.created_at),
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
                                        {t('Edit / Moderate')}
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
            <Head title={t('Doctor Reviews')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Doctor Reviews')}
                    description={t(
                        'Moderate patient reviews tied to completed doctor consultations.',
                    )}
                    actions={
                        can('doctor-review.create') ? (
                            <Button
                                onClick={() => {
                                    setEditing(undefined);
                                    setFormOpen(true);
                                }}
                            >
                                <Plus />
                                {t('New review')}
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
                    searchPlaceholder={t('Search doctor, patient or comment…')}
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
                        value={reviews.meta.per_page}
                        disabled={isLoading}
                        onChange={(perPage) =>
                            apply({ per_page: perPage, page: 1 }, true)
                        }
                    />
                </DataTableToolbar>

                <div className="space-y-4">
                    <DataTable
                        columns={columns}
                        data={reviews.data}
                        isLoading={isLoading}
                        emptyState={{
                            icon: Star,
                            title: t('No doctor reviews found'),
                            description: t(
                                'Doctor ratings submitted after visits appear here for moderation.',
                            ),
                        }}
                    />

                    <DataTablePagination
                        meta={reviews.meta}
                        disabled={isLoading}
                        onPageChange={(page) => apply({ page }, true)}
                    />
                </div>
            </div>

            <DoctorReviewFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                appointments={appointments}
                statuses={statuses}
                review={editing}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete doctor review?')}
                description={t(
                    'This doctor review will be permanently deleted.',
                )}
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />
        </>
    );
}

DoctorReviewsIndex.layout = {
    breadcrumbs: [{ title: 'Doctor Reviews', href: index() }],
};
