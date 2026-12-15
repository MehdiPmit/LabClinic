import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    Ban,
    MoreHorizontal,
    Plus,
    QrCode as QrIcon,
    Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { PageHeader } from '@/components/app/page-header';
import {
    IssuedQrRevealDialog,
    IssueQrDialog,
} from '@/components/clinic/qr-code-dialogs';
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
import { destroy, index, revoke } from '@/routes/qr-codes';
import type {
    IssuedQrPayload,
    Paginated,
    Patient,
    Prescription,
    QrCode,
} from '@/types';

type Filters = {
    search?: string | null;
    state?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    qrCodes: Paginated<QrCode>;
    filters: Filters;
    patients: Patient[];
    prescriptions: Prescription[];
};

export default function QrCodesIndex({
    qrCodes,
    filters,
    patients,
    prescriptions,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const [search, setSearch] = useState(filters.search ?? '');
    const [stateFilter, setStateFilter] = useState(filters.state ?? 'all');
    const [issueOpen, setIssueOpen] = useState(false);
    const [issuedQr, setIssuedQr] = useState<IssuedQrPayload | null>(null);
    const [pendingDelete, setPendingDelete] = useState<QrCode | null>(null);

    useEffect(
        () =>
            router.on('flash', (event) => {
                const flash = (event as CustomEvent).detail?.flash;
                const payload = flash?.issued_qr as IssuedQrPayload | undefined;

                if (payload?.token) {
                    setIssuedQr(payload);
                }
            }),
        [],
    );

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const canRevoke = can('qr-code.revoke');
    const canDelete = can('qr-code.delete');

    const columns: ColumnDef<QrCode>[] = [
        {
            accessorKey: 'token_preview',
            header: () => t('Token hash'),
            cell: ({ row }) => (
                <Badge variant="outline" className="font-mono text-xs">
                    {row.original.token_preview}
                </Badge>
            ),
        },
        {
            id: 'target',
            header: () => t('Linked patient / Rx'),
            cell: ({ row }) => (
                <div className="space-y-0.5">
                    <div className="font-medium">
                        {row.original.patient?.name ??
                            row.original.prescription?.consultation?.appointment
                                ?.patient?.name ??
                            '—'}
                    </div>
                    {row.original.prescription && (
                        <div className="text-xs text-muted-foreground">
                            {row.original.prescription.prescription_no}
                        </div>
                    )}
                </div>
            ),
        },
        {
            accessorKey: 'state',
            header: () => t('State'),
            cell: ({ row }) => (
                <ClinicStatusBadge
                    status={row.original.state}
                    label={row.original.state_label}
                />
            ),
        },
        {
            accessorKey: 'expires_at',
            header: () => t('Expires at'),
            cell: ({ row }) => formatDateTime(row.original.expires_at),
        },
        {
            accessorKey: 'created_at',
            header: () => t('Issued at'),
            cell: ({ row }) => formatDateTime(row.original.created_at),
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) => {
                if (!canRevoke && !canDelete) {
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
                                {canRevoke &&
                                    row.original.state === 'active' && (
                                        <DropdownMenuItem
                                            onSelect={() =>
                                                router.post(
                                                    revoke.url(row.original.id),
                                                    {},
                                                    { preserveScroll: true },
                                                )
                                            }
                                        >
                                            <Ban className="mr-2 size-4" />
                                            {t('Revoke token')}
                                        </DropdownMenuItem>
                                    )}
                                {canDelete && (
                                    <>
                                        {canRevoke &&
                                            row.original.state === 'active' && (
                                                <DropdownMenuSeparator />
                                            )}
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
            <Head title={t('QR Codes')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('QR Codes')}
                    description={t(
                        'Issue, verify and revoke cryptographic QR tokens for patients and prescriptions.',
                    )}
                    actions={
                        can('qr-code.create') ? (
                            <Button onClick={() => setIssueOpen(true)}>
                                <Plus />
                                {t('Issue QR code')}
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
                        'Search patient name, ID or prescription no…',
                    )}
                >
                    <Select
                        value={stateFilter}
                        onValueChange={(value) => {
                            setStateFilter(value);
                            apply(
                                {
                                    state: value === 'all' ? undefined : value,
                                    page: 1,
                                },
                                true,
                            );
                        }}
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder={t('All states')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('All states')}
                            </SelectItem>
                            <SelectItem value="active">
                                {t('Active')}
                            </SelectItem>
                            <SelectItem value="expired">
                                {t('Expired')}
                            </SelectItem>
                            <SelectItem value="revoked">
                                {t('Revoked')}
                            </SelectItem>
                        </SelectContent>
                    </Select>

                    <DataTablePerPage
                        value={qrCodes.meta.per_page}
                        disabled={isLoading}
                        onChange={(perPage) =>
                            apply({ per_page: perPage, page: 1 }, true)
                        }
                    />
                </DataTableToolbar>

                <div className="space-y-4">
                    <DataTable
                        columns={columns}
                        data={qrCodes.data}
                        isLoading={isLoading}
                        emptyState={{
                            icon: QrIcon,
                            title: t('No QR codes issued'),
                            description: t(
                                'Issue a verification QR code for a patient or prescription, or download a prescription PDF.',
                            ),
                        }}
                    />

                    <DataTablePagination
                        meta={qrCodes.meta}
                        disabled={isLoading}
                        onPageChange={(page) => apply({ page }, true)}
                    />
                </div>
            </div>

            <IssueQrDialog
                open={issueOpen}
                onOpenChange={setIssueOpen}
                patients={patients}
                prescriptions={prescriptions}
            />

            <IssuedQrRevealDialog
                issued={issuedQr}
                onClose={() => setIssuedQr(null)}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete QR code?')}
                description={t(
                    'Any printed QR codes using this token will immediately fail verification.',
                )}
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />
        </>
    );
}

QrCodesIndex.layout = {
    breadcrumbs: [{ title: 'QR Codes', href: index() }],
};
