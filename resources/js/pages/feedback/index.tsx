import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    CheckCircle2,
    MessageSquareHeart,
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
import { FeedbackFormDialog } from '@/components/clinic/feedback-dialogs';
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
import { destroy, index, review as markReviewed } from '@/routes/feedback';
import type { Feedback, Paginated, Patient } from '@/types';

type Filters = {
    search?: string | null;
    rating?: string | number | null;
    reviewed?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    feedback: Paginated<Feedback>;
    filters: Filters;
    patients: Patient[];
};

export default function FeedbackIndex({ feedback, filters, patients }: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const [search, setSearch] = useState(filters.search ?? '');
    const [reviewed, setReviewed] = useState(filters.reviewed ?? 'all');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Feedback | undefined>(undefined);
    const [pendingDelete, setPendingDelete] = useState<Feedback | null>(null);

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const canReview = can('feedback.review');
    const canUpdate = can('feedback.update');
    const canDelete = can('feedback.delete');

    const columns: ColumnDef<Feedback>[] = [
        {
            id: 'patient',
            header: () => t('Patient'),
            cell: ({ row }) => (
                <div>
                    <div className="font-medium">
                        {row.original.patient?.name ??
                            `#${row.original.patient_id}`}
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {row.original.patient?.patient_no ?? ''}
                    </div>
                </div>
            ),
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
            id: 'review_status',
            header: () => t('Review status'),
            cell: ({ row }) =>
                row.original.reviewed_at ? (
                    <div>
                        <Badge variant="default">{t('Reviewed')}</Badge>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                            {row.original.reviewer?.name ?? ''}{' '}
                            {formatDateTime(row.original.reviewed_at)}
                        </div>
                    </div>
                ) : (
                    <Badge variant="secondary">{t('Pending review')}</Badge>
                ),
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) => {
                if (!canReview && !canUpdate && !canDelete) {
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
                                {canReview && !row.original.reviewed_at && (
                                    <DropdownMenuItem
                                        onSelect={() =>
                                            router.post(
                                                markReviewed.url(
                                                    row.original.id,
                                                ),
                                                {},
                                                { preserveScroll: true },
                                            )
                                        }
                                    >
                                        <CheckCircle2 className="mr-2 size-4" />
                                        {t('Mark reviewed')}
                                    </DropdownMenuItem>
                                )}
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
            <Head title={t('Patient Feedback')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Patient Feedback')}
                    description={t(
                        'Review patient satisfaction ratings and follow up on comments.',
                    )}
                    actions={
                        can('feedback.create') ? (
                            <Button
                                onClick={() => {
                                    setEditing(undefined);
                                    setFormOpen(true);
                                }}
                            >
                                <Plus />
                                {t('New feedback')}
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
                    searchPlaceholder={t('Search patient or comment…')}
                >
                    <Select
                        value={reviewed}
                        onValueChange={(value) => {
                            setReviewed(value);
                            apply(
                                {
                                    reviewed:
                                        value === 'all' ? undefined : value,
                                    page: 1,
                                },
                                true,
                            );
                        }}
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder={t('All items')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('All items')}
                            </SelectItem>
                            <SelectItem value="true">
                                {t('Reviewed')}
                            </SelectItem>
                            <SelectItem value="false">
                                {t('Pending review')}
                            </SelectItem>
                        </SelectContent>
                    </Select>

                    <DataTablePerPage
                        value={feedback.meta.per_page}
                        disabled={isLoading}
                        onChange={(perPage) =>
                            apply({ per_page: perPage, page: 1 }, true)
                        }
                    />
                </DataTableToolbar>

                <div className="space-y-4">
                    <DataTable
                        columns={columns}
                        data={feedback.data}
                        isLoading={isLoading}
                        emptyState={{
                            icon: MessageSquareHeart,
                            title: t('No feedback recorded'),
                            description: t(
                                'Patient ratings and comments will appear here.',
                            ),
                        }}
                    />

                    <DataTablePagination
                        meta={feedback.meta}
                        disabled={isLoading}
                        onPageChange={(page) => apply({ page }, true)}
                    />
                </div>
            </div>

            <FeedbackFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                patients={patients}
                feedback={editing}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete feedback?')}
                description={t(
                    'This feedback entry will be permanently deleted.',
                )}
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />
        </>
    );
}

FeedbackIndex.layout = {
    breadcrumbs: [{ title: 'Patient Feedback', href: index() }],
};
