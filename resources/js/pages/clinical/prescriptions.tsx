import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    Download,
    ExternalLink,
    FileText,
    MoreHorizontal,
    Pencil,
    Plus,
    Printer,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { PageHeader } from '@/components/app/page-header';
import {
    PrescriptionDetailsSheet,
    PrescriptionFormDialog,
} from '@/components/clinic/clinical-dialogs';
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
import { destroy, index, pdf } from '@/routes/prescriptions';
import type {
    Consultation,
    Medicine,
    Paginated,
    Prescription,
    SelectOption,
} from '@/types';

type Filters = {
    search?: string | null;
    consultation_id?: string | number | null;
    status?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    prescriptions: Paginated<Prescription>;
    filters: Filters;
    statuses: SelectOption[];
    consultations: Consultation[];
    medicines: Medicine[];
};

export default function PrescriptionsIndex({
    prescriptions,
    filters,
    statuses,
    consultations,
    medicines,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Prescription | undefined>(undefined);
    const [detailsTarget, setDetailsTarget] = useState<Prescription | null>(
        null,
    );
    const [pendingDelete, setPendingDelete] = useState<Prescription | null>(
        null,
    );

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const columns: ColumnDef<Prescription>[] = [
        {
            accessorKey: 'prescription_no',
            header: () => t('Prescription no.'),
            cell: ({ row }) => (
                <Badge variant="outline">{row.original.prescription_no}</Badge>
            ),
        },
        {
            id: 'patient',
            header: () => t('Patient'),
            cell: ({ row }) => {
                const patient = row.original.consultation?.appointment?.patient;
                return (
                    <div>
                        <div className="font-medium">
                            {patient?.name ??
                                `#${row.original.consultation_id}`}
                        </div>
                        {patient?.patient_no && (
                            <div className="text-xs text-muted-foreground">
                                {patient.patient_no}
                            </div>
                        )}
                    </div>
                );
            },
        },
        {
            id: 'doctor',
            header: () => t('Doctor'),
            cell: ({ row }) =>
                row.original.consultation?.appointment?.doctor?.user?.name ??
                '—',
        },
        {
            id: 'items',
            header: () => t('Medications'),
            cell: ({ row }) => {
                const items = row.original.items ?? [];
                if (items.length === 0) {
                    return (
                        <span className="text-xs text-muted-foreground">—</span>
                    );
                }
                const preview = items
                    .slice(0, 2)
                    .map((item) => item.medicine_name)
                    .join(', ');
                return (
                    <span className="text-sm text-muted-foreground">
                        {preview}
                        {items.length > 2 ? ` (+${items.length - 2})` : ''}
                    </span>
                );
            },
        },
        {
            accessorKey: 'issued_at',
            header: () => t('Issued at'),
            cell: ({ row }) => formatDateTime(row.original.issued_at),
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
                const canUpdate = can('prescription.update');
                const canDelete = can('prescription.delete');

                return (
                    <div
                        className="flex justify-end gap-1"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <Button
                            variant="ghost"
                            size="icon"
                            asChild
                            aria-label={t('Preview PDF')}
                        >
                            <a
                                href={pdf.url(row.original.id)}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Printer className="size-4" />
                            </a>
                        </Button>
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
                                <DropdownMenuItem asChild>
                                    <a
                                        href={pdf.url(row.original.id)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <ExternalLink className="mr-2 size-4" />
                                        {t('Preview PDF')}
                                    </a>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <a
                                        href={pdf.url(row.original.id, {
                                            query: { download: 1 },
                                        })}
                                    >
                                        <Download className="mr-2 size-4" />
                                        {t('Download PDF')}
                                    </a>
                                </DropdownMenuItem>
                                {canUpdate && (
                                    <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onSelect={() => {
                                                setEditing(row.original);
                                                setFormOpen(true);
                                            }}
                                        >
                                            <Pencil className="mr-2 size-4" />
                                            {t('Edit')}
                                        </DropdownMenuItem>
                                    </>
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
            <Head title={t('Prescriptions')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Prescriptions')}
                    description={t(
                        'Issue digital prescriptions with structured dosage schedules.',
                    )}
                    actions={
                        can('prescription.create') ? (
                            <Button
                                onClick={() => {
                                    setEditing(undefined);
                                    setFormOpen(true);
                                }}
                            >
                                <Plus />
                                {t('New prescription')}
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
                        'Search prescription number or patient…',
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
                        value={prescriptions.meta.per_page}
                        disabled={isLoading}
                        onChange={(perPage) =>
                            apply({ per_page: perPage, page: 1 }, true)
                        }
                    />
                </DataTableToolbar>

                <div className="space-y-4">
                    <DataTable
                        columns={columns}
                        data={prescriptions.data}
                        isLoading={isLoading}
                        onRowClick={setDetailsTarget}
                        emptyState={{
                            icon: FileText,
                            title: t('No prescriptions found'),
                            description: t(
                                'Issue a prescription linked to a consultation.',
                            ),
                        }}
                    />

                    <DataTablePagination
                        meta={prescriptions.meta}
                        disabled={isLoading}
                        onPageChange={(page) => apply({ page }, true)}
                    />
                </div>
            </div>

            <PrescriptionFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                statuses={statuses}
                consultations={consultations}
                medicines={medicines}
                prescription={editing}
            />

            <PrescriptionDetailsSheet
                prescription={detailsTarget}
                onOpenChange={(open) => {
                    if (!open) {
                        setDetailsTarget(null);
                    }
                }}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete prescription?')}
                description={
                    pendingDelete
                        ? t(
                              ':name will be permanently deleted. This cannot be undone.',
                              { name: pendingDelete.prescription_no },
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

PrescriptionsIndex.layout = {
    breadcrumbs: [{ title: 'Prescriptions', href: index() }],
};
