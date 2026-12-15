import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    Download,
    FileSpreadsheet,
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
import { PatientReportFormDialog } from '@/components/clinic/clinical-dialogs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCan } from '@/hooks/use-can';
import {
    useDataTableFilters,
    type TableFilters,
} from '@/hooks/use-data-table-filters';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/format';
import { destroy, download, index } from '@/routes/patient-reports';
import type { Consultation, Paginated, Patient, PatientReport } from '@/types';

type Filters = {
    search?: string | null;
    patient_id?: string | number | null;
    consultation_id?: string | number | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    reports: Paginated<PatientReport>;
    filters: Filters;
    patients: Patient[];
    consultations: Consultation[];
};

export default function PatientReportsIndex({
    reports,
    filters,
    patients,
    consultations,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const [search, setSearch] = useState(filters.search ?? '');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<PatientReport | undefined>(
        undefined,
    );
    const [pendingDelete, setPendingDelete] = useState<PatientReport | null>(
        null,
    );

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const columns: ColumnDef<PatientReport>[] = [
        {
            accessorKey: 'title',
            header: () => t('Report title'),
            cell: ({ row }) => (
                <div className="min-w-0">
                    <p className="truncate font-medium">{row.original.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                        {row.original.mime_type}
                    </p>
                </div>
            ),
        },
        {
            id: 'patient',
            header: () => t('Patient'),
            cell: ({ row }) => {
                const patient = row.original.patient;
                return (
                    <div>
                        <div className="font-medium">
                            {patient?.name ?? `#${row.original.patient_id}`}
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
            id: 'consultation',
            header: () => t('Visit / Consultation'),
            cell: ({ row }) =>
                row.original.consultation_id ? (
                    <Badge variant="outline">
                        #{row.original.consultation_id}
                    </Badge>
                ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                ),
        },
        {
            accessorKey: 'report_date',
            header: () => t('Report date'),
            cell: ({ row }) => formatDate(row.original.report_date),
        },
        {
            accessorKey: 'shared_at',
            header: () => t('Shared'),
            cell: ({ row }) =>
                row.original.shared_at ? (
                    <Badge variant="default">{t('Shared')}</Badge>
                ) : (
                    <Badge variant="outline">{t('Private')}</Badge>
                ),
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) => {
                const canUpdate = can('patient-report.update');
                const canDelete = can('patient-report.delete');

                return (
                    <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" asChild>
                            <a
                                href={download.url(row.original.id)}
                                aria-label={t('Download')}
                            >
                                <Download className="size-4" />
                            </a>
                        </Button>
                        {(canUpdate || canDelete) && (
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
                                                    setPendingDelete(
                                                        row.original,
                                                    )
                                                }
                                            >
                                                <Trash2 className="mr-2 size-4" />
                                                {t('Delete')}
                                            </DropdownMenuItem>
                                        </>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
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
            <Head title={t('Patient Reports')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Patient Reports')}
                    description={t(
                        'Upload, organize and share patient laboratory and diagnostic reports.',
                    )}
                    actions={
                        can('patient-report.create') ? (
                            <Button
                                onClick={() => {
                                    setEditing(undefined);
                                    setFormOpen(true);
                                }}
                            >
                                <Plus />
                                {t('Upload report')}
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
                    searchPlaceholder={t('Search report title or patient…')}
                >
                    <DataTablePerPage
                        value={reports.meta.per_page}
                        disabled={isLoading}
                        onChange={(perPage) =>
                            apply({ per_page: perPage, page: 1 }, true)
                        }
                    />
                </DataTableToolbar>

                <div className="space-y-4">
                    <DataTable
                        columns={columns}
                        data={reports.data}
                        isLoading={isLoading}
                        emptyState={{
                            icon: FileSpreadsheet,
                            title: t('No reports found'),
                            description: t(
                                'Upload diagnostic or imaging reports for patients.',
                            ),
                        }}
                    />

                    <DataTablePagination
                        meta={reports.meta}
                        disabled={isLoading}
                        onPageChange={(page) => apply({ page }, true)}
                    />
                </div>
            </div>

            <PatientReportFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                patients={patients}
                consultations={consultations}
                report={editing}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete patient report?')}
                description={
                    pendingDelete
                        ? t(
                              ':name will be permanently deleted. This cannot be undone.',
                              { name: pendingDelete.title },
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

PatientReportsIndex.layout = {
    breadcrumbs: [{ title: 'Patient Reports', href: index() }],
};
