import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    CreditCard,
    DollarSign,
    Plus,
    Printer,
    RotateCcw,
    Trash2,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { PageHeader } from '@/components/app/page-header';
import { StatCard } from '@/components/app/stat-card';
import {
    PaymentFormDialog,
    RefundFormDialog,
} from '@/components/clinic/billing-dialogs';
import { InvoiceReceiptDialog } from '@/components/clinic/invoice-receipt-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCan } from '@/hooks/use-can';
import {
    useDataTableFilters,
    type TableFilters,
} from '@/hooks/use-data-table-filters';
import { useTranslation } from '@/hooks/use-translation';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { index as billsIndex } from '@/routes/bills';
import { destroy as destroyPayment, index } from '@/routes/payments';
import { destroy as destroyRefund } from '@/routes/refunds';
import type {
    Bill,
    Paginated,
    Payment,
    PaymentDeskSummary,
    Refund,
    SelectOption,
} from '@/types';

type Filters = {
    search?: string | null;
    bill_id?: string | number | null;
    method?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    payments: Paginated<Payment>;
    refunds: Paginated<Refund>;
    summary?: PaymentDeskSummary;
    filters: Filters;
    methods: SelectOption[];
    bills: Bill[];
    allPayments: Payment[];
};

export default function PaymentsIndex({
    payments,
    refunds,
    summary,
    filters,
    methods,
    bills,
    allPayments,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const [search, setSearch] = useState(filters.search ?? '');
    const [method, setMethod] = useState(filters.method ?? 'all');
    const [payDialogOpen, setPayDialogOpen] = useState(false);
    const [refundDialogOpen, setRefundDialogOpen] = useState(false);
    const [defaultPayment, setDefaultPayment] = useState<Payment | undefined>(
        undefined,
    );
    const [receiptBill, setReceiptBill] = useState<Bill | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<{
        type: 'payment' | 'refund';
        id: number;
    } | null>(null);

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const paymentColumns: ColumnDef<Payment>[] = [
        {
            accessorKey: 'receipt_no',
            header: () => t('Receipt no.'),
            cell: ({ row }) => (
                <Badge variant="outline">{row.original.receipt_no}</Badge>
            ),
        },
        {
            id: 'bill',
            header: () => t('Bill / Patient'),
            cell: ({ row }) => (
                <div>
                    <p className="font-medium">
                        {row.original.bill?.bill_no ??
                            `#${row.original.bill_id}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {row.original.bill?.patient?.name}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'method',
            header: () => t('Method'),
            cell: ({ row }) => row.original.method_label ?? row.original.method,
        },
        {
            accessorKey: 'amount',
            header: () => t('Amount'),
            cell: ({ row }) => formatCurrency(row.original.amount),
        },
        {
            accessorKey: 'refundable_amount',
            header: () => t('Refundable'),
            cell: ({ row }) => formatCurrency(row.original.refundable_amount),
        },
        {
            accessorKey: 'paid_at',
            header: () => t('Paid at'),
            cell: ({ row }) => formatDateTime(row.original.paid_at),
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) => (
                <div className="flex justify-end gap-1">
                    {row.original.bill && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                setReceiptBill(row.original.bill ?? null)
                            }
                            aria-label={t('Print Receipt')}
                        >
                            <Printer className="size-4" />
                        </Button>
                    )}
                    {can('refund.create') &&
                        row.original.refundable_amount > 0 && (
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                    setDefaultPayment(row.original);
                                    setRefundDialogOpen(true);
                                }}
                                aria-label={t('Process refund')}
                            >
                                <RotateCcw className="size-4" />
                            </Button>
                        )}
                    {can('payment.delete') && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                setDeleteTarget({
                                    type: 'payment',
                                    id: row.original.id,
                                })
                            }
                            aria-label={t('Delete')}
                        >
                            <Trash2 className="size-4 text-destructive" />
                        </Button>
                    )}
                </div>
            ),
        },
    ];

    const refundColumns: ColumnDef<Refund>[] = [
        {
            id: 'receipt',
            header: () => t('Receipt no.'),
            cell: ({ row }) => (
                <Badge variant="outline">
                    {row.original.payment?.receipt_no ??
                        `#${row.original.payment_id}`}
                </Badge>
            ),
        },
        {
            id: 'patient',
            header: () => t('Patient'),
            cell: ({ row }) => row.original.payment?.bill?.patient?.name ?? '—',
        },
        {
            accessorKey: 'amount',
            header: () => t('Amount'),
            cell: ({ row }) => formatCurrency(row.original.amount),
        },
        {
            accessorKey: 'reason',
            header: () => t('Reason'),
            cell: ({ row }) => row.original.reason,
        },
        {
            accessorKey: 'refunded_at',
            header: () => t('Refunded at'),
            cell: ({ row }) => formatDateTime(row.original.refunded_at),
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) =>
                can('refund.delete') ? (
                    <div className="flex justify-end">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                setDeleteTarget({
                                    type: 'refund',
                                    id: row.original.id,
                                })
                            }
                            aria-label={t('Delete')}
                        >
                            <Trash2 className="size-4 text-destructive" />
                        </Button>
                    </div>
                ) : null,
        },
    ];

    const confirmDelete = () => {
        if (!deleteTarget) {
            return;
        }
        const url =
            deleteTarget.type === 'payment'
                ? destroyPayment.url(deleteTarget.id)
                : destroyRefund.url(deleteTarget.id);

        router.delete(url, {
            preserveScroll: true,
            onFinish: () => setDeleteTarget(null),
        });
    };

    return (
        <>
            <Head title={t('Payments & Refunds')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Payments & Refunds')}
                    description={t(
                        'Track payment receipts, refund transactions and bill settlement status.',
                    )}
                    actions={
                        <>
                            {can('refund.create') && (
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setDefaultPayment(undefined);
                                        setRefundDialogOpen(true);
                                    }}
                                >
                                    <RotateCcw />
                                    {t('Process refund')}
                                </Button>
                            )}
                            {can('payment.create') && (
                                <Button onClick={() => setPayDialogOpen(true)}>
                                    <Plus />
                                    {t('Record payment')}
                                </Button>
                            )}
                        </>
                    }
                />

                {summary && (
                    <div className="grid gap-4 sm:grid-cols-3">
                        <StatCard
                            label={t('Total Collected')}
                            value={formatCurrency(summary.total_collected)}
                            description={`${t("Today's collected")}: ${formatCurrency(summary.today_collected)}`}
                            icon={DollarSign}
                        />
                        <StatCard
                            label={t('Total Refunded')}
                            value={formatCurrency(summary.total_refunded)}
                            icon={RotateCcw}
                        />
                        <StatCard
                            label={t('Net Revenue')}
                            value={formatCurrency(summary.net_collected)}
                            icon={Wallet}
                        />
                    </div>
                )}

                <DataTableToolbar
                    searchValue={search}
                    onSearchChange={(value) => {
                        setSearch(value);
                        apply({ search: value, page: 1 });
                    }}
                    searchPlaceholder={t('Search receipt or reference…')}
                >
                    <Select
                        value={method}
                        onValueChange={(value) => {
                            setMethod(value);
                            apply(
                                {
                                    method: value === 'all' ? undefined : value,
                                    page: 1,
                                },
                                true,
                            );
                        }}
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder={t('All methods')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('All methods')}
                            </SelectItem>
                            {methods.map((option) => (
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
                        value={payments.meta.per_page}
                        disabled={isLoading}
                        onChange={(perPage) =>
                            apply({ per_page: perPage, page: 1 }, true)
                        }
                    />
                </DataTableToolbar>

                <Tabs defaultValue="payments" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="payments">
                            {t('Payments')} ({payments.meta.total})
                        </TabsTrigger>
                        <TabsTrigger value="refunds">
                            {t('Refunds')} ({refunds.meta.total})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="payments" className="space-y-4">
                        <DataTable
                            columns={paymentColumns}
                            data={payments.data}
                            isLoading={isLoading}
                            emptyState={{
                                icon: CreditCard,
                                title: t('No payments recorded'),
                                description: t(
                                    'Record payments against issued patient bills.',
                                ),
                            }}
                        />
                        <DataTablePagination
                            meta={payments.meta}
                            disabled={isLoading}
                            onPageChange={(page) => apply({ page }, true)}
                        />
                    </TabsContent>

                    <TabsContent value="refunds" className="space-y-4">
                        <DataTable
                            columns={refundColumns}
                            data={refunds.data}
                            emptyState={{
                                icon: RotateCcw,
                                title: t('No refunds processed'),
                                description: t(
                                    'Processed payment refunds will appear here.',
                                ),
                            }}
                        />
                        <DataTablePagination
                            meta={refunds.meta}
                            disabled={isLoading}
                            onPageChange={(page) => apply({ page }, true)}
                        />
                    </TabsContent>
                </Tabs>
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

            <PaymentFormDialog
                open={payDialogOpen}
                onOpenChange={setPayDialogOpen}
                bills={bills}
                methods={methods}
            />

            <RefundFormDialog
                open={refundDialogOpen}
                onOpenChange={setRefundDialogOpen}
                payments={allPayments}
                defaultPayment={defaultPayment}
            />

            <ConfirmDialog
                open={deleteTarget !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeleteTarget(null);
                    }
                }}
                title={t('Confirm deletion')}
                description={t('This record will be permanently deleted.')}
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />
        </>
    );
}

PaymentsIndex.layout = {
    breadcrumbs: [
        { title: 'Bills & Invoices', href: billsIndex() },
        { title: 'Payments & Refunds', href: index() },
    ],
};
