import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    CreditCard,
    MoreHorizontal,
    Pencil,
    Pill,
    Printer,
    Receipt,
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
    BillDetailsSheet,
    BillFormDialog,
    PaymentFormDialog,
} from '@/components/clinic/billing-dialogs';
import { InvoiceReceiptDialog } from '@/components/clinic/invoice-receipt-dialog';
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
import { formatCurrency, formatDateTime } from '@/lib/format';
import { index as billsIndex } from '@/routes/bills';
import { destroy, index } from '@/routes/sales';
import type {
    Bill,
    BillItem,
    ClinicService,
    Medicine,
    Paginated,
    Patient,
    SelectOption,
} from '@/types';

type Filters = {
    search?: string | null;
    type?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    sales: Paginated<BillItem>;
    filters: Filters;
    statuses: SelectOption[];
    paymentMethods: SelectOption[];
    patients: Patient[];
    services: ClinicService[];
    medicines: Medicine[];
};

function resolveSaleType(
    item: BillItem,
): 'medicine' | 'service' | 'room' | 'other' {
    const desc = item.description ?? '';
    if (
        desc.startsWith('Medicine:') ||
        desc.includes('(Single pcs)') ||
        desc.includes('(Full box')
    ) {
        return 'medicine';
    }
    if (item.service_id !== null || desc.startsWith('Service:')) {
        return 'service';
    }
    if (item.room_booking_id !== null) {
        return 'room';
    }
    return 'other';
}

export default function AllSalesIndex({
    sales,
    filters,
    statuses,
    paymentMethods,
    patients,
    services,
    medicines,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();
    const [search, setSearch] = useState(filters.search ?? '');
    const [type, setType] = useState(filters.type ?? 'all');
    const [receiptBill, setReceiptBill] = useState<Bill | null>(null);
    const [detailsBill, setDetailsBill] = useState<Bill | null>(null);
    const [editingBill, setEditingBill] = useState<Bill | undefined>(undefined);
    const [billFormOpen, setBillFormOpen] = useState(false);
    const [payBill, setPayBill] = useState<Bill | undefined>(undefined);
    const [payDialogOpen, setPayDialogOpen] = useState(false);
    const [pendingDelete, setPendingDelete] = useState<BillItem | null>(null);

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const confirmDelete = () => {
        if (!pendingDelete) {
            return;
        }
        router.delete(destroy.url(pendingDelete.id), {
            preserveScroll: true,
            onFinish: () => setPendingDelete(null),
        });
    };

    const columns: ColumnDef<BillItem>[] = [
        {
            id: 'bill_no',
            header: () => t('Bill No.'),
            cell: ({ row }) => (
                <div>
                    <div className="font-mono text-xs font-semibold">
                        {row.original.bill?.bill_no ??
                            `#${row.original.bill_id}`}
                    </div>
                    {row.original.bill?.issued_at && (
                        <div className="text-xs text-muted-foreground">
                            {formatDateTime(row.original.bill.issued_at)}
                        </div>
                    )}
                </div>
            ),
        },
        {
            id: 'patient',
            header: () => t('Patient'),
            cell: ({ row }) => {
                const patient = row.original.bill?.patient;
                return (
                    <div>
                        <div className="font-medium">
                            {patient?.name ??
                                `#${row.original.bill?.patient_id ?? ''}`}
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
            id: 'type',
            header: () => t('Type'),
            cell: ({ row }) => {
                const kind = resolveSaleType(row.original);
                const label =
                    kind === 'medicine'
                        ? t('Medicine')
                        : kind === 'service'
                          ? t('Service')
                          : kind === 'room'
                            ? t('Room')
                            : t('Other');
                return <Badge variant="outline">{label}</Badge>;
            },
        },
        {
            accessorKey: 'description',
            header: () => t('Item'),
            cell: ({ row }) => row.original.description,
        },
        {
            accessorKey: 'quantity',
            header: () => t('Qty'),
            cell: ({ row }) => (
                <span className="tabular-nums">{row.original.quantity}</span>
            ),
        },
        {
            accessorKey: 'unit_price',
            header: () => t('Unit Price'),
            cell: ({ row }) => (
                <span className="tabular-nums">
                    {formatCurrency(row.original.unit_price)}
                </span>
            ),
        },
        {
            accessorKey: 'line_total',
            header: () => t('Total'),
            cell: ({ row }) => (
                <span className="font-medium tabular-nums">
                    {formatCurrency(row.original.line_total)}
                </span>
            ),
        },
        {
            id: 'bill_status',
            header: () => t('Payment'),
            cell: ({ row }) =>
                row.original.bill ? (
                    <div className="space-y-0.5">
                        <ClinicStatusBadge
                            status={row.original.bill.status}
                            label={row.original.bill.status_label}
                        />
                        {row.original.bill.balance_due > 0 && (
                            <div className="text-xs text-amber-600 dark:text-amber-400">
                                {t('Due')}:{' '}
                                {formatCurrency(row.original.bill.balance_due)}
                            </div>
                        )}
                    </div>
                ) : null,
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) => {
                const bill = row.original.bill ?? null;
                const canUpdate = can('bill.update');
                const canDelete = can('bill.delete');
                const canPay =
                    can('payment.create') &&
                    bill !== null &&
                    bill.status !== 'cancelled' &&
                    bill.balance_due > 0;

                return (
                    <div
                        className="flex justify-end gap-1"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {bill && (
                            <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                aria-label={t('Print Invoice')}
                                onClick={() => setReceiptBill(bill)}
                            >
                                <Printer className="size-4" />
                            </Button>
                        )}
                        {(canUpdate || canDelete || canPay) && (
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
                                    {canPay && bill && (
                                        <DropdownMenuItem
                                            onSelect={() => {
                                                setPayBill(bill);
                                                setPayDialogOpen(true);
                                            }}
                                        >
                                            <CreditCard className="mr-2 size-4" />
                                            {t('Record payment')}
                                        </DropdownMenuItem>
                                    )}
                                    {canUpdate && bill && (
                                        <DropdownMenuItem
                                            onSelect={() => {
                                                setEditingBill(bill);
                                                setBillFormOpen(true);
                                            }}
                                        >
                                            <Pencil className="mr-2 size-4" />
                                            {t('Edit bill & items')}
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
                                                {t('Delete item')}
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

    return (
        <>
            <Head title={t('All Sales')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('All Sales')}
                    description={t(
                        'Complete paginated log of all medicine, service, and room sales with full bill & payment management.',
                    )}
                    actions={
                        <Button variant="outline" asChild>
                            <Link href={billsIndex()}>
                                <Receipt className="mr-1.5 size-4" />
                                {t('POS & Bills')}
                            </Link>
                        </Button>
                    }
                />

                <DataTableToolbar
                    searchValue={search}
                    onSearchChange={(value) => {
                        setSearch(value);
                        apply({ search: value, page: 1 });
                    }}
                    searchPlaceholder={t('Search item, bill no., or patient…')}
                >
                    <Select
                        value={type}
                        onValueChange={(value) => {
                            setType(value);
                            apply({ type: value, page: 1 }, true);
                        }}
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('All types')}
                            </SelectItem>
                            <SelectItem value="medicine">
                                {t('Medicine Sales')}
                            </SelectItem>
                            <SelectItem value="service">
                                {t('Service Sales')}
                            </SelectItem>
                            <SelectItem value="room">
                                {t('Room Stays')}
                            </SelectItem>
                        </SelectContent>
                    </Select>

                    <DataTablePerPage
                        value={sales.meta.per_page}
                        disabled={isLoading}
                        onChange={(perPage) =>
                            apply({ per_page: perPage, page: 1 }, true)
                        }
                    />
                </DataTableToolbar>

                <div className="space-y-4">
                    <DataTable
                        columns={columns}
                        data={sales.data}
                        isLoading={isLoading}
                        onRowClick={(item) => {
                            if (item.bill) {
                                setDetailsBill(item.bill);
                            }
                        }}
                        emptyState={{
                            icon: Pill,
                            title: t('No sales found'),
                            description: t(
                                'Sales from POS billing and room discharges will appear here.',
                            ),
                        }}
                    />

                    <DataTablePagination
                        meta={sales.meta}
                        disabled={isLoading}
                        onPageChange={(page) => apply({ page }, true)}
                    />
                </div>
            </div>

            <InvoiceReceiptDialog
                open={receiptBill !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setReceiptBill(null);
                    }
                }}
                bill={receiptBill}
            />

            <BillFormDialog
                open={billFormOpen}
                onOpenChange={setBillFormOpen}
                statuses={statuses}
                patients={patients}
                services={services}
                medicines={medicines}
                appointments={[]}
                roomBookings={[]}
                bill={editingBill}
            />

            <BillDetailsSheet
                bill={detailsBill}
                onOpenChange={(open) => {
                    if (!open) {
                        setDetailsBill(null);
                    }
                }}
                onRecordPayment={
                    can('payment.create')
                        ? (bill) => {
                              setDetailsBill(null);
                              setPayBill(bill);
                              setPayDialogOpen(true);
                          }
                        : undefined
                }
            />

            <PaymentFormDialog
                open={payDialogOpen}
                onOpenChange={setPayDialogOpen}
                methods={paymentMethods}
                bills={payBill ? [payBill] : []}
                defaultBill={payBill}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete sale item?')}
                description={t(
                    'This line item will be removed and the bill status will be recalculated.',
                )}
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />
        </>
    );
}

AllSalesIndex.layout = {
    breadcrumbs: [
        { title: 'Bills & Invoices', href: billsIndex() },
        { title: 'All Sales', href: index() },
    ],
};
