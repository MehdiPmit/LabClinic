import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef, SortingState } from '@tanstack/react-table';
import { ArrowLeft, GitCompareArrows, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTableColumnHeader } from '@/components/app/data-table/data-table-column-header';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { DataTableViewControls } from '@/components/app/data-table/data-table-view-controls';
import { PageHeader } from '@/components/app/page-header';
import { PatientMatchDecisionBadge } from '@/components/patient/patient-match-decision-badge';
import { Button } from '@/components/ui/button';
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
import { useTablePreferences } from '@/hooks/use-table-preferences';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/format';
import { destroy, index, update } from '@/routes/patient-match-reviews';
import { index as patientsIndex } from '@/routes/patients';
import type {
    Paginated,
    PatientMatchDecision,
    PatientMatchReview,
} from '@/types';

type Filters = {
    search?: string | null;
    patient_id?: string | number | null;
    decision?: string | null;
    order_by?: string | null;
    order_direction?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type DecisionOption = {
    value: PatientMatchDecision;
    label: string;
};

type Props = {
    reviews: Paginated<PatientMatchReview>;
    filters: Filters;
    decisions: DecisionOption[];
};

export default function PatientMatchReviewsIndex({
    reviews,
    filters,
    decisions,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const [search, setSearch] = useState(filters.search ?? '');
    const [decision, setDecision] = useState(filters.decision ?? 'all');
    const [pendingDelete, setPendingDelete] =
        useState<PatientMatchReview | null>(null);

    const { apply, replace, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const tablePreferences = useTablePreferences('patient-match-reviews');

    const savedViewFilters = {
        search: search || undefined,
        decision: decision === 'all' ? undefined : decision,
        order_by: filters.order_by ?? undefined,
        order_direction: filters.order_direction ?? undefined,
    };

    const applySavedView = (
        next: Record<string, string | number | boolean | null | undefined>,
    ) => {
        setSearch(typeof next.search === 'string' ? next.search : '');
        setDecision(typeof next.decision === 'string' ? next.decision : 'all');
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

    const columns: ColumnDef<PatientMatchReview>[] = [
        {
            id: 'patient',
            enableSorting: false,
            meta: { label: t('Patient') },
            header: () => t('Patient'),
            cell: ({ row }) => (
                <div className="min-w-0">
                    <p className="truncate font-medium">
                        {row.original.patient?.name ??
                            `#${row.original.patient_id}`}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                        {row.original.patient?.patient_no} ·{' '}
                        {row.original.patient?.phone}
                    </p>
                </div>
            ),
        },
        {
            id: 'candidate',
            enableSorting: false,
            meta: { label: t('Candidate patient') },
            header: () => t('Candidate patient'),
            cell: ({ row }) => (
                <div className="min-w-0">
                    <p className="truncate font-medium">
                        {row.original.candidate?.name ??
                            `#${row.original.candidate_id}`}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                        {row.original.candidate?.patient_no} ·{' '}
                        {row.original.candidate?.phone}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'decision',
            enableSorting: true,
            meta: { label: t('Decision') },
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={t('Decision')} />
            ),
            cell: ({ row }) =>
                can('patient-match-review.update') ? (
                    <Select
                        value={row.original.decision}
                        onValueChange={(value) =>
                            router.patch(
                                update.url(row.original.id),
                                { decision: value },
                                { preserveScroll: true },
                            )
                        }
                    >
                        <SelectTrigger className="w-44">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {decisions.map((option) => (
                                <SelectItem
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                ) : (
                    <PatientMatchDecisionBadge
                        decision={row.original.decision}
                        label={row.original.decision_label}
                    />
                ),
        },
        {
            id: 'reviewer',
            enableSorting: false,
            meta: { label: t('Reviewed by') },
            header: () => t('Reviewed by'),
            cell: ({ row }) => (
                <span className="text-sm">
                    {row.original.reviewer?.name ??
                        `#${row.original.reviewed_by}`}
                </span>
            ),
        },
        {
            accessorKey: 'created_at',
            enableSorting: true,
            meta: { label: t('Reviewed') },
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={t('Reviewed')} />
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
            cell: ({ row }) =>
                can('patient-match-review.delete') ? (
                    <div className="flex justify-end">
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label={t('Delete')}
                            onClick={() => setPendingDelete(row.original)}
                        >
                            <Trash2 className="size-4 text-destructive" />
                        </Button>
                    </div>
                ) : null,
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
            <Head title={t('Match reviews')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Match reviews')}
                    description={t(
                        'Audit and manage staff decisions for potential duplicate patient records.',
                    )}
                    actions={
                        can('patient.view.all') && (
                            <Button variant="outline" asChild>
                                <Link href={patientsIndex()}>
                                    <ArrowLeft />
                                    {t('Back to patients')}
                                </Link>
                            </Button>
                        )
                    }
                />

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
                        value={decision}
                        onValueChange={(value) => {
                            setDecision(value);
                            apply(
                                {
                                    decision:
                                        value === 'all' ? undefined : value,
                                    page: 1,
                                },
                                true,
                            );
                        }}
                    >
                        <SelectTrigger className="w-44">
                            <SelectValue placeholder={t('All decisions')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('All decisions')}
                            </SelectItem>
                            {decisions.map((option) => (
                                <SelectItem
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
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
                        sorting={sorting}
                        onSortingChange={handleSortingChange}
                        density={tablePreferences.density}
                        columnVisibility={tablePreferences.columnVisibility}
                        onColumnVisibilityChange={
                            tablePreferences.setColumnVisibility
                        }
                        stickyHeader={tablePreferences.stickyHeader}
                        emptyState={{
                            icon: GitCompareArrows,
                            title: t('No match reviews found'),
                            description: t(
                                'Staff decisions on potential duplicate patients will appear here.',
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

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete match review?')}
                description={t(
                    'This match review record will be permanently deleted.',
                )}
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />
        </>
    );
}

PatientMatchReviewsIndex.layout = {
    breadcrumbs: [
        { title: 'Patients', href: patientsIndex() },
        { title: 'Match reviews', href: index() },
    ],
};
