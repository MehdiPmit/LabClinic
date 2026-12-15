import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    Ban,
    BriefcaseMedical,
    CreditCard,
    DollarSign,
    Minus,
    MoreHorizontal,
    Pencil,
    Pill,
    Plus,
    Printer,
    Receipt,
    ShoppingCart,
    Trash2,
    Wallet,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { PageHeader } from '@/components/app/page-header';
import { StatCard } from '@/components/app/stat-card';
import {
    BillDetailsSheet,
    BillFormDialog,
    CancelBillDialog,
    PaymentFormDialog,
} from '@/components/clinic/billing-dialogs';
import { InvoiceReceiptDialog } from '@/components/clinic/invoice-receipt-dialog';
import {
    type DeskPatientState,
    PatientSelectorCard,
} from '@/components/clinic/patient-selector-card';
import {
    computeDiscountAndNet,
    type DiscountType,
    type PaymentSplitDraft,
    PaymentSplitCollector,
} from '@/components/clinic/payment-split-collector';
import { ClinicStatusBadge } from '@/components/clinic/status-badge';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCan } from '@/hooks/use-can';
import {
    useDataTableFilters,
    type TableFilters,
} from '@/hooks/use-data-table-filters';
import { useTranslation } from '@/hooks/use-translation';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { destroy, index, pos } from '@/routes/bills';
import { index as paymentsIndex } from '@/routes/payments';
import type {
    Appointment,
    Bill,
    BillDeskSummary,
    ClinicService,
    Medicine,
    Paginated,
    Patient,
    PaymentMethod,
    RoomBooking,
    SelectOption,
} from '@/types';

type Filters = {
    search?: string | null;
    patient_id?: string | number | null;
    status?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    bills: Paginated<Bill>;
    recentBills?: Bill[];
    summary?: BillDeskSummary;
    suggestedPatientNo?: string;
    filters: Filters;
    statuses: SelectOption[];
    paymentMethods: SelectOption[];
    patients: Patient[];
    services: ClinicService[];
    medicines: Medicine[];
    appointments: Appointment[];
    roomBookings: RoomBooking[];
};

type CartItemDraft = {
    key: string;
    service_id: number | null;
    appointment_id: number | null;
    room_booking_id: number | null;
    description: string;
    quantity: number;
    unit_price: number;
};

export default function BillsIndex({
    bills,
    recentBills = [],
    summary,
    suggestedPatientNo,
    filters,
    statuses,
    paymentMethods,
    patients,
    services,
    medicines,
    appointments,
    roomBookings,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();
    const isPatientOnly = !can('bill.create') && !can('bill.view.all');

    const [activeTab, setActiveTab] = useState<'pos' | 'ledger' | 'sales'>(
        () =>
            isPatientOnly ||
            filters.search ||
            filters.status ||
            Number(filters.page ?? 1) > 1
                ? 'ledger'
                : 'pos',
    );
    const [posCatalogTab, setPosCatalogTab] = useState<'medicine' | 'service'>(
        'medicine',
    );
    const [medicineQuery, setMedicineQuery] = useState('');
    const [medicinePriceMode, setMedicinePriceMode] = useState<'piece' | 'box'>(
        'piece',
    );
    const [salesSearch, setSalesSearch] = useState('');
    const [salesTypeFilter, setSalesTypeFilter] = useState<
        'all' | 'medicine' | 'service'
    >('all');

    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Bill | undefined>(undefined);
    const [detailsTarget, setDetailsTarget] = useState<Bill | null>(null);
    const [cancelTarget, setCancelTarget] = useState<Bill | null>(null);
    const [payDialogOpen, setPayDialogOpen] = useState(false);
    const [payBill, setPayBill] = useState<Bill | undefined>(undefined);
    const [pendingDelete, setPendingDelete] = useState<Bill | null>(null);
    const [receiptBill, setReceiptBill] = useState<Bill | null>(null);

    useEffect(
        () =>
            router.on('flash', (event) => {
                const flash = (event as CustomEvent).detail?.flash;
                const payload = flash?.last_created_bill as Bill | undefined;

                if (payload?.id) {
                    setReceiptBill(payload);
                }
            }),
        [],
    );

    const defaultPaymentMethod =
        (paymentMethods[0]?.value as PaymentMethod | undefined) ?? 'cash';

    const [patientState, setPatientState] = useState<DeskPatientState>(() => ({
        mode: 'existing',
        patientId: filters.patient_id ? String(filters.patient_id) : '',
        patientName: '',
        patientPhone: '',
        patientAge: '',
    }));
    const [serviceQuery, setServiceQuery] = useState('');
    const [cartItems, setCartItems] = useState<CartItemDraft[]>([]);
    const [discountType, setDiscountType] = useState<DiscountType>('none');
    const [discountValue, setDiscountValue] = useState('0');
    const [collectPayment, setCollectPayment] = useState(true);
    const [paymentSplits, setPaymentSplits] = useState<PaymentSplitDraft[]>(
        () => [
            {
                method: defaultPaymentMethod,
                amount: '0.00',
                reference: '',
            },
        ],
    );
    const [posSubmitting, setPosSubmitting] = useState(false);
    const [posErrors, setPosErrors] = useState<Record<string, string>>({});

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const activeServices = useMemo(() => {
        const list = services.filter((s) => s.status === 'active');
        const q = serviceQuery.trim().toLowerCase();
        if (!q) {
            return list;
        }
        return list.filter((s) => s.name.toLowerCase().includes(q));
    }, [serviceQuery, services]);

    const activeMedicines = useMemo(() => {
        const list = medicines.filter((m) => m.status === 'active');
        const q = medicineQuery.trim().toLowerCase();
        if (!q) {
            return list;
        }
        return list.filter((m) => m.name.toLowerCase().includes(q));
    }, [medicineQuery, medicines]);

    const resolveMedicineSalePrice = (
        med: Medicine,
        mode: 'piece' | 'box',
    ): number => {
        if (mode === 'box') {
            return Number((med.mrp_price ?? 0).toFixed(2));
        }
        if (med.piece_price > 0) {
            return Number(med.piece_price.toFixed(2));
        }
        return med.pack_size >= 1
            ? Number(((med.mrp_price ?? 0) / med.pack_size).toFixed(2))
            : Number((med.mrp_price ?? 0).toFixed(2));
    };

    const allSalesRows = useMemo(() => {
        const rows = bills.data.flatMap((bill) =>
            (bill.items ?? []).map((item) => {
                const desc = item.description ?? '';
                const isMed =
                    desc.startsWith('Medicine:') ||
                    desc.includes('(Single pcs)') ||
                    desc.includes('(Full box');
                const isSvc =
                    item.service_id !== null || desc.startsWith('Service:');
                const saleType: 'medicine' | 'service' | 'other' = isMed
                    ? 'medicine'
                    : isSvc
                      ? 'service'
                      : 'other';

                return {
                    id: `${bill.id}-${item.id}`,
                    bill,
                    billNo: bill.bill_no,
                    issuedAt: bill.issued_at,
                    patientName: bill.patient?.name ?? `#${bill.patient_id}`,
                    patientNo: bill.patient?.patient_no ?? '',
                    saleType,
                    description: desc,
                    quantity: item.quantity,
                    unitPrice: item.unit_price,
                    lineTotal: item.line_total,
                };
            }),
        );

        const q = salesSearch.trim().toLowerCase();
        return rows.filter((row) => {
            if (salesTypeFilter !== 'all' && row.saleType !== salesTypeFilter) {
                return false;
            }
            if (!q) {
                return true;
            }
            return (
                row.description.toLowerCase().includes(q) ||
                row.billNo.toLowerCase().includes(q) ||
                row.patientName.toLowerCase().includes(q)
            );
        });
    }, [bills.data, salesSearch, salesTypeFilter]);

    const cartSubtotal = useMemo(
        () =>
            Math.round(
                cartItems.reduce(
                    (sum, item) => sum + item.quantity * item.unit_price,
                    0,
                ) * 100,
            ) / 100,
        [cartItems],
    );

    const syncSinglePaymentAmount = (
        nextItems: CartItemDraft[],
        nextDiscountType: DiscountType,
        nextDiscountValue: string,
    ) => {
        const nextSub =
            Math.round(
                nextItems.reduce(
                    (sum, item) => sum + item.quantity * item.unit_price,
                    0,
                ) * 100,
            ) / 100;
        const { netTotal } = computeDiscountAndNet(
            nextSub,
            nextDiscountType,
            nextDiscountValue,
        );
        setPaymentSplits((prev) =>
            prev.length === 1
                ? [{ ...prev[0], amount: netTotal.toFixed(2) }]
                : prev,
        );
    };

    const addServiceToCart = (service: ClinicService) => {
        const existingIdx = cartItems.findIndex(
            (item) => item.service_id === service.id,
        );
        let next: CartItemDraft[];
        if (existingIdx >= 0) {
            next = cartItems.map((item, idx) =>
                idx === existingIdx
                    ? { ...item, quantity: item.quantity + 1 }
                    : item,
            );
        } else {
            next = [
                ...cartItems,
                {
                    key: `svc-${service.id}`,
                    service_id: service.id,
                    appointment_id: null,
                    room_booking_id: null,
                    description: service.name,
                    quantity: 1,
                    unit_price: Number(service.price),
                },
            ];
        }
        setCartItems(next);
        syncSinglePaymentAmount(next, discountType, discountValue);
    };

    const addMedicineToCart = (med: Medicine) => {
        const modeLabel =
            medicinePriceMode === 'box'
                ? `${t('Full box')} (${med.pack_size ?? 1} ${t('pcs')})`
                : t('Single pcs');
        const key = `med-${med.id}-${medicinePriceMode}`;
        const unitPrice = resolveMedicineSalePrice(med, medicinePriceMode);
        const existingIdx = cartItems.findIndex((item) => item.key === key);

        let next: CartItemDraft[];
        if (existingIdx >= 0) {
            next = cartItems.map((item, idx) =>
                idx === existingIdx
                    ? { ...item, quantity: item.quantity + 1 }
                    : item,
            );
        } else {
            next = [
                ...cartItems,
                {
                    key,
                    service_id: null,
                    appointment_id: null,
                    room_booking_id: null,
                    description: `Medicine: ${med.name} (${modeLabel})`,
                    quantity: 1,
                    unit_price: unitPrice,
                },
            ];
        }
        setCartItems(next);
        syncSinglePaymentAmount(next, discountType, discountValue);
    };

    const addCustomCartItem = () => {
        const next: CartItemDraft[] = [
            ...cartItems,
            {
                key: `custom-${cartItems.length + 1}-${Date.now()}`,
                service_id: null,
                appointment_id: null,
                room_booking_id: null,
                description: t('Custom charge'),
                quantity: 1,
                unit_price: 0,
            },
        ];
        setCartItems(next);
        syncSinglePaymentAmount(next, discountType, discountValue);
    };

    const updateCartItem = (index: number, patch: Partial<CartItemDraft>) => {
        const next = cartItems.map((item, idx) =>
            idx === index ? { ...item, ...patch } : item,
        );
        setCartItems(next);
        syncSinglePaymentAmount(next, discountType, discountValue);
    };

    const removeCartItem = (index: number) => {
        const next = cartItems.filter((_, idx) => idx !== index);
        setCartItems(next);
        syncSinglePaymentAmount(next, discountType, discountValue);
    };

    const resetPosDesk = () => {
        setPatientState({
            mode: 'existing',
            patientId: '',
            patientName: '',
            patientPhone: '',
            patientAge: '',
        });
        setCartItems([]);
        setDiscountType('none');
        setDiscountValue('0');
        setPaymentSplits([
            {
                method: defaultPaymentMethod,
                amount: '0.00',
                reference: '',
            },
        ]);
        setPosErrors({});
    };

    const submitPosBill = (event: FormEvent) => {
        event.preventDefault();
        setPosErrors({});
        setPosSubmitting(true);

        const activeSplits = collectPayment
            ? paymentSplits
                  .filter((item) => Number(item.amount || 0) > 0)
                  .map((item) => ({
                      method: item.method,
                      amount: Number(item.amount),
                      reference: item.reference || null,
                  }))
            : [];

        router.post(
            pos.url(),
            {
                patient_id:
                    patientState.mode === 'existing' && patientState.patientId
                        ? Number(patientState.patientId)
                        : null,
                patient_name:
                    patientState.mode === 'new'
                        ? patientState.patientName
                        : null,
                patient_phone:
                    patientState.mode === 'new'
                        ? patientState.patientPhone
                        : null,
                patient_age:
                    patientState.mode === 'new' && patientState.patientAge
                        ? Number(patientState.patientAge)
                        : null,
                discount_type: discountType,
                discount_value: Number(discountValue || 0),
                collect_payment: collectPayment,
                items: cartItems.map((item) => ({
                    service_id: item.service_id,
                    appointment_id: item.appointment_id,
                    room_booking_id: item.room_booking_id,
                    description: item.description,
                    quantity: item.quantity,
                    unit_price: item.unit_price,
                })),
                payments: activeSplits,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    resetPosDesk();
                },
                onError: (errors) => {
                    setPosErrors(errors);
                },
                onFinish: () => {
                    setPosSubmitting(false);
                },
            },
        );
    };

    const columns: ColumnDef<Bill>[] = [
        {
            accessorKey: 'bill_no',
            header: () => t('Bill no.'),
            cell: ({ row }) => (
                <Badge variant="outline">{row.original.bill_no}</Badge>
            ),
        },
        {
            id: 'patient',
            header: () => t('Patient'),
            cell: ({ row }) => (
                <div>
                    <p className="font-medium">
                        {row.original.patient?.name ??
                            `#${row.original.patient_id}`}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                        {row.original.patient?.patient_no}
                        {row.original.patient?.phone
                            ? ` · ${row.original.patient.phone}`
                            : ''}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'issued_at',
            header: () => t('Issued at'),
            cell: ({ row }) => formatDateTime(row.original.issued_at),
        },
        {
            accessorKey: 'total',
            header: () => t('Total'),
            cell: ({ row }) => formatCurrency(row.original.total),
        },
        {
            accessorKey: 'balance_due',
            header: () => t('Balance due'),
            cell: ({ row }) => formatCurrency(row.original.balance_due),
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
                const canUpdate = can('bill.update');
                const canPay =
                    can('payment.create') &&
                    row.original.status !== 'cancelled' &&
                    row.original.balance_due > 0;
                const canDelete = can('bill.delete');

                return (
                    <div
                        className="flex justify-end gap-1"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label={t('Print Invoice')}
                            onClick={() => setReceiptBill(row.original)}
                        >
                            <Printer className="size-4" />
                        </Button>
                        {(canUpdate || canPay || canDelete) && (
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
                                    {canPay && (
                                        <DropdownMenuItem
                                            onSelect={() => {
                                                setPayBill(row.original);
                                                setPayDialogOpen(true);
                                            }}
                                        >
                                            <CreditCard className="mr-2 size-4" />
                                            {t('Record payment')}
                                        </DropdownMenuItem>
                                    )}
                                    {canUpdate && (
                                        <>
                                            <DropdownMenuItem
                                                onSelect={() => {
                                                    setEditing(row.original);
                                                    setFormOpen(true);
                                                }}
                                            >
                                                <Pencil className="mr-2 size-4" />
                                                {t('Edit')}
                                            </DropdownMenuItem>
                                            {row.original.status !==
                                                'cancelled' && (
                                                <DropdownMenuItem
                                                    onSelect={() =>
                                                        setCancelTarget(
                                                            row.original,
                                                        )
                                                    }
                                                >
                                                    <Ban className="mr-2 size-4" />
                                                    {t('Cancel bill')}
                                                </DropdownMenuItem>
                                            )}
                                        </>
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
            <Head title={t('Bills & Invoices')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={
                        isPatientOnly
                            ? t('My Bills & Invoices')
                            : t('Billing POS & Invoices')
                    }
                    description={
                        isPatientOnly
                            ? t(
                                  'View your clinic bills, payment status and print invoices.',
                              )
                            : t(
                                  'Build itemized lab & clinic bills on the POS desk, collect split payments and print thermal or A4 invoices.',
                              )
                    }
                    actions={
                        <>
                            {can('payment.view.all') && (
                                <Button variant="outline" asChild>
                                    <Link href={paymentsIndex()}>
                                        <CreditCard />
                                        {t('Payments & Refunds')}
                                    </Link>
                                </Button>
                            )}
                            {can('bill.create') && (
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setEditing(undefined);
                                        setFormOpen(true);
                                    }}
                                >
                                    <Plus />
                                    {t('Manual bill dialog')}
                                </Button>
                            )}
                        </>
                    }
                />

                {summary && (
                    <div className="grid gap-4 sm:grid-cols-3">
                        <StatCard
                            label={t("Today's Billed")}
                            value={formatCurrency(summary.today_billed)}
                            icon={Receipt}
                        />
                        <StatCard
                            label={t("Today's Collected")}
                            value={formatCurrency(summary.today_collected)}
                            icon={DollarSign}
                        />
                        <StatCard
                            label={t('Outstanding Due')}
                            value={formatCurrency(summary.outstanding_due)}
                            icon={Wallet}
                        />
                    </div>
                )}

                <Tabs
                    value={activeTab}
                    onValueChange={(value) =>
                        setActiveTab(value as 'pos' | 'ledger' | 'sales')
                    }
                    className="space-y-4"
                >
                    {!isPatientOnly && (
                        <TabsList>
                            <TabsTrigger value="pos">
                                <ShoppingCart className="mr-1.5 size-4" />
                                {t('POS Quick Billing')}
                            </TabsTrigger>
                            <TabsTrigger value="sales">
                                <Pill className="mr-1.5 size-4" />
                                {t('All Sales')} ({allSalesRows.length})
                            </TabsTrigger>
                            <TabsTrigger value="ledger">
                                <Receipt className="mr-1.5 size-4" />
                                {t('Bills & Invoices Ledger')} (
                                {bills.meta.total})
                            </TabsTrigger>
                        </TabsList>
                    )}

                    {!isPatientOnly && (
                        <TabsContent value="pos" className="space-y-4">
                            <form
                                onSubmit={submitPosBill}
                                noValidate
                                className="grid gap-6 lg:grid-cols-12"
                            >
                                <div className="space-y-4 lg:col-span-7">
                                    <PatientSelectorCard
                                        patients={patients}
                                        value={patientState}
                                        onChange={setPatientState}
                                        suggestedPatientNo={suggestedPatientNo}
                                        errors={posErrors}
                                        idPrefix="pos-patient"
                                    />

                                    <Card>
                                        <CardHeader className="pb-3">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div>
                                                    <CardTitle className="text-base">
                                                        {t(
                                                            'Medicine & Service Sales',
                                                        )}
                                                    </CardTitle>
                                                    <CardDescription>
                                                        {t(
                                                            'Select Medicine Sale or Service Sales and click items to add to cart.',
                                                        )}
                                                    </CardDescription>
                                                </div>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={addCustomCartItem}
                                                >
                                                    <Plus className="mr-1 size-3.5" />
                                                    {t('Custom item')}
                                                </Button>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <Tabs
                                                value={posCatalogTab}
                                                onValueChange={(val) =>
                                                    setPosCatalogTab(
                                                        val as
                                                            | 'medicine'
                                                            | 'service',
                                                    )
                                                }
                                                className="space-y-4"
                                            >
                                                <TabsList className="grid w-full grid-cols-2">
                                                    <TabsTrigger value="medicine">
                                                        <Pill className="mr-1.5 size-4" />
                                                        {t('Medicine Sale')}
                                                    </TabsTrigger>
                                                    <TabsTrigger value="service">
                                                        <BriefcaseMedical className="mr-1.5 size-4" />
                                                        {t('Service Sales')}
                                                    </TabsTrigger>
                                                </TabsList>

                                                <TabsContent
                                                    value="medicine"
                                                    className="space-y-4"
                                                >
                                                    <div className="flex flex-wrap items-end justify-between gap-3">
                                                        <div className="grid min-w-[200px] flex-1 gap-1.5">
                                                            <Label htmlFor="pos-med-search">
                                                                {t(
                                                                    'Search medicines',
                                                                )}
                                                            </Label>
                                                            <Input
                                                                id="pos-med-search"
                                                                value={
                                                                    medicineQuery
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    setMedicineQuery(
                                                                        event
                                                                            .target
                                                                            .value,
                                                                    )
                                                                }
                                                                placeholder={t(
                                                                    'Filter medicines by name…',
                                                                )}
                                                            />
                                                        </div>

                                                        <div className="inline-flex rounded-md border bg-background p-0.5 text-xs">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setMedicinePriceMode(
                                                                        'piece',
                                                                    )
                                                                }
                                                                className={`rounded px-2.5 py-1.5 font-medium transition-colors ${
                                                                    medicinePriceMode ===
                                                                    'piece'
                                                                        ? 'bg-primary text-primary-foreground'
                                                                        : 'text-muted-foreground hover:text-foreground'
                                                                }`}
                                                            >
                                                                {t(
                                                                    'Single pcs',
                                                                )}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setMedicinePriceMode(
                                                                        'box',
                                                                    )
                                                                }
                                                                className={`rounded px-2.5 py-1.5 font-medium transition-colors ${
                                                                    medicinePriceMode ===
                                                                    'box'
                                                                        ? 'bg-primary text-primary-foreground'
                                                                        : 'text-muted-foreground hover:text-foreground'
                                                                }`}
                                                            >
                                                                {t('Full box')}
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {activeMedicines.length ===
                                                    0 ? (
                                                        <p className="py-6 text-center text-sm text-muted-foreground">
                                                            {t(
                                                                'No matching active medicines.',
                                                            )}
                                                        </p>
                                                    ) : (
                                                        <div className="grid max-h-[340px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2 xl:grid-cols-3">
                                                            {activeMedicines.map(
                                                                (med) => {
                                                                    const price =
                                                                        resolveMedicineSalePrice(
                                                                            med,
                                                                            medicinePriceMode,
                                                                        );
                                                                    return (
                                                                        <button
                                                                            key={
                                                                                med.id
                                                                            }
                                                                            type="button"
                                                                            onClick={() =>
                                                                                addMedicineToCart(
                                                                                    med,
                                                                                )
                                                                            }
                                                                            className="flex flex-col justify-between rounded-lg border bg-background p-3 text-left transition-colors hover:border-primary/50 hover:bg-accent"
                                                                        >
                                                                            <span className="line-clamp-2 text-sm font-medium">
                                                                                {
                                                                                    med.name
                                                                                }
                                                                            </span>
                                                                            <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                                                                                <span className="font-mono font-bold text-primary">
                                                                                    {formatCurrency(
                                                                                        price,
                                                                                    )}
                                                                                </span>
                                                                                <span className="text-muted-foreground">
                                                                                    {medicinePriceMode ===
                                                                                    'box'
                                                                                        ? `${med.pack_size ?? 1} ${t('pcs/box')}`
                                                                                        : t(
                                                                                              'per pc',
                                                                                          )}
                                                                                </span>
                                                                            </div>
                                                                        </button>
                                                                    );
                                                                },
                                                            )}
                                                        </div>
                                                    )}
                                                </TabsContent>

                                                <TabsContent
                                                    value="service"
                                                    className="space-y-4"
                                                >
                                                    <div className="grid gap-1.5">
                                                        <Label htmlFor="pos-svc-search">
                                                            {t(
                                                                'Search services',
                                                            )}
                                                        </Label>
                                                        <Input
                                                            id="pos-svc-search"
                                                            value={serviceQuery}
                                                            onChange={(event) =>
                                                                setServiceQuery(
                                                                    event.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder={t(
                                                                'Filter lab tests, procedures…',
                                                            )}
                                                        />
                                                    </div>

                                                    {activeServices.length ===
                                                    0 ? (
                                                        <p className="py-6 text-center text-sm text-muted-foreground">
                                                            {t(
                                                                'No matching active services.',
                                                            )}
                                                        </p>
                                                    ) : (
                                                        <div className="grid max-h-[340px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2 xl:grid-cols-3">
                                                            {activeServices.map(
                                                                (svc) => (
                                                                    <button
                                                                        key={
                                                                            svc.id
                                                                        }
                                                                        type="button"
                                                                        onClick={() =>
                                                                            addServiceToCart(
                                                                                svc,
                                                                            )
                                                                        }
                                                                        className="flex flex-col justify-between rounded-lg border bg-background p-3 text-left transition-colors hover:border-primary/50 hover:bg-accent"
                                                                    >
                                                                        <span className="line-clamp-2 text-sm font-medium">
                                                                            {
                                                                                svc.name
                                                                            }
                                                                        </span>
                                                                        <span className="mt-2 font-mono text-xs font-bold text-primary">
                                                                            {formatCurrency(
                                                                                svc.price,
                                                                            )}
                                                                        </span>
                                                                    </button>
                                                                ),
                                                            )}
                                                        </div>
                                                    )}
                                                </TabsContent>
                                            </Tabs>
                                        </CardContent>
                                    </Card>

                                    {recentBills.length > 0 && (
                                        <Card>
                                            <CardHeader className="pb-2">
                                                <CardTitle className="text-sm">
                                                    {t(
                                                        'Recent Bills (Reprint)',
                                                    )}
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-1.5">
                                                {recentBills
                                                    .slice(0, 6)
                                                    .map((item) => (
                                                        <div
                                                            key={item.id}
                                                            className="flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs"
                                                        >
                                                            <div className="min-w-0">
                                                                <span className="font-mono font-semibold">
                                                                    {
                                                                        item.bill_no
                                                                    }
                                                                </span>{' '}
                                                                ·{' '}
                                                                <span className="truncate font-medium">
                                                                    {
                                                                        item
                                                                            .patient
                                                                            ?.name
                                                                    }
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-medium tabular-nums">
                                                                    {formatCurrency(
                                                                        item.total,
                                                                    )}
                                                                </span>
                                                                <ClinicStatusBadge
                                                                    status={
                                                                        item.status
                                                                    }
                                                                    label={
                                                                        item.status_label
                                                                    }
                                                                />
                                                                <Button
                                                                    type="button"
                                                                    size="icon"
                                                                    variant="ghost"
                                                                    aria-label={t(
                                                                        'Print Invoice',
                                                                    )}
                                                                    onClick={() =>
                                                                        setReceiptBill(
                                                                            item,
                                                                        )
                                                                    }
                                                                >
                                                                    <Printer className="size-3.5" />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    ))}
                                            </CardContent>
                                        </Card>
                                    )}
                                </div>

                                <div className="space-y-4 lg:col-span-5">
                                    <Card>
                                        <CardHeader className="pb-3">
                                            <div className="flex items-center justify-between gap-2">
                                                <CardTitle className="flex items-center gap-2 text-base">
                                                    <ShoppingCart className="size-4 text-primary" />
                                                    {t('POS Invoice Cart')}
                                                </CardTitle>
                                                <Badge variant="secondary">
                                                    {cartItems.length}{' '}
                                                    {t('items')}
                                                </Badge>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            <InputError
                                                message={posErrors.items}
                                            />
                                            {cartItems.length === 0 ? (
                                                <p className="rounded-md border border-dashed py-8 text-center text-xs text-muted-foreground">
                                                    {t(
                                                        'Click a service on the left or add a custom item to start billing.',
                                                    )}
                                                </p>
                                            ) : (
                                                <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                                                    {cartItems.map(
                                                        (item, idx) => (
                                                            <div
                                                                key={item.key}
                                                                className="space-y-2 rounded-md border p-2.5 text-xs"
                                                            >
                                                                <div className="flex items-center gap-2">
                                                                    <Input
                                                                        value={
                                                                            item.description
                                                                        }
                                                                        onChange={(
                                                                            event,
                                                                        ) =>
                                                                            updateCartItem(
                                                                                idx,
                                                                                {
                                                                                    description:
                                                                                        event
                                                                                            .target
                                                                                            .value,
                                                                                },
                                                                            )
                                                                        }
                                                                        className="h-8 text-xs font-medium"
                                                                    />
                                                                    <Button
                                                                        type="button"
                                                                        size="icon"
                                                                        variant="ghost"
                                                                        className="size-8 shrink-0"
                                                                        onClick={() =>
                                                                            removeCartItem(
                                                                                idx,
                                                                            )
                                                                        }
                                                                        aria-label={t(
                                                                            'Remove item',
                                                                        )}
                                                                    >
                                                                        <Trash2 className="size-3.5 text-destructive" />
                                                                    </Button>
                                                                </div>

                                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                                    <div className="flex items-center gap-1">
                                                                        <Button
                                                                            type="button"
                                                                            size="icon"
                                                                            variant="outline"
                                                                            className="size-7"
                                                                            onClick={() =>
                                                                                updateCartItem(
                                                                                    idx,
                                                                                    {
                                                                                        quantity:
                                                                                            Math.max(
                                                                                                1,
                                                                                                item.quantity -
                                                                                                    1,
                                                                                            ),
                                                                                    },
                                                                                )
                                                                            }
                                                                            aria-label={t(
                                                                                'Decrease quantity',
                                                                            )}
                                                                        >
                                                                            <Minus className="size-3" />
                                                                        </Button>
                                                                        <span className="w-8 text-center font-mono font-semibold">
                                                                            {
                                                                                item.quantity
                                                                            }
                                                                        </span>
                                                                        <Button
                                                                            type="button"
                                                                            size="icon"
                                                                            variant="outline"
                                                                            className="size-7"
                                                                            onClick={() =>
                                                                                updateCartItem(
                                                                                    idx,
                                                                                    {
                                                                                        quantity:
                                                                                            item.quantity +
                                                                                            1,
                                                                                    },
                                                                                )
                                                                            }
                                                                            aria-label={t(
                                                                                'Increase quantity',
                                                                            )}
                                                                        >
                                                                            <Plus className="size-3" />
                                                                        </Button>
                                                                    </div>

                                                                    <div className="flex items-center gap-2">
                                                                        <Input
                                                                            type="number"
                                                                            min={
                                                                                0
                                                                            }
                                                                            step="0.01"
                                                                            className="h-7 w-24 text-right font-mono text-xs"
                                                                            value={
                                                                                item.unit_price
                                                                            }
                                                                            onChange={(
                                                                                event,
                                                                            ) =>
                                                                                updateCartItem(
                                                                                    idx,
                                                                                    {
                                                                                        unit_price:
                                                                                            Number(
                                                                                                event
                                                                                                    .target
                                                                                                    .value ||
                                                                                                    0,
                                                                                            ),
                                                                                    },
                                                                                )
                                                                            }
                                                                        />
                                                                        <span className="min-w-20 text-right font-mono font-semibold tabular-nums">
                                                                            {formatCurrency(
                                                                                item.quantity *
                                                                                    item.unit_price,
                                                                            )}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ),
                                                    )}
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>

                                    <PaymentSplitCollector
                                        subtotal={cartSubtotal}
                                        discountType={discountType}
                                        discountValue={discountValue}
                                        onDiscountTypeChange={(nextType) => {
                                            setDiscountType(nextType);
                                            syncSinglePaymentAmount(
                                                cartItems,
                                                nextType,
                                                discountValue,
                                            );
                                        }}
                                        onDiscountValueChange={(nextVal) => {
                                            setDiscountValue(nextVal);
                                            syncSinglePaymentAmount(
                                                cartItems,
                                                discountType,
                                                nextVal,
                                            );
                                        }}
                                        collectPayment={collectPayment}
                                        onCollectPaymentChange={
                                            setCollectPayment
                                        }
                                        collectToggleLabel={t(
                                            'Collect payment now (uncheck to issue unpaid due bill)',
                                        )}
                                        payments={paymentSplits}
                                        onPaymentsChange={setPaymentSplits}
                                        paymentMethods={paymentMethods}
                                        errors={posErrors}
                                        idPrefix="pos-pay"
                                    />

                                    <div className="flex flex-wrap justify-end gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={resetPosDesk}
                                        >
                                            {t('Clear')}
                                        </Button>
                                        {can('bill.create') && (
                                            <Button
                                                type="submit"
                                                disabled={
                                                    posSubmitting ||
                                                    cartItems.length === 0
                                                }
                                            >
                                                {posSubmitting && (
                                                    <Spinner className="mr-2" />
                                                )}
                                                <Printer className="mr-1.5 size-4" />
                                                {t('Checkout & Print Invoice')}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </form>
                        </TabsContent>
                    )}

                    <TabsContent value="ledger" className="space-y-4">
                        <DataTableToolbar
                            searchValue={search}
                            onSearchChange={(value) => {
                                setSearch(value);
                                apply({ search: value, page: 1 });
                            }}
                            searchPlaceholder={t(
                                'Search bill number or patient…',
                            )}
                        >
                            <Select
                                value={status}
                                onValueChange={(value) => {
                                    setStatus(value);
                                    apply(
                                        {
                                            status:
                                                value === 'all'
                                                    ? undefined
                                                    : value,
                                            page: 1,
                                        },
                                        true,
                                    );
                                }}
                            >
                                <SelectTrigger className="w-40">
                                    <SelectValue
                                        placeholder={t('All statuses')}
                                    />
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
                                value={bills.meta.per_page}
                                disabled={isLoading}
                                onChange={(perPage) =>
                                    apply({ per_page: perPage, page: 1 }, true)
                                }
                            />
                        </DataTableToolbar>

                        <div className="space-y-4">
                            <DataTable
                                columns={columns}
                                data={bills.data}
                                isLoading={isLoading}
                                onRowClick={setDetailsTarget}
                                emptyState={{
                                    icon: Receipt,
                                    title: t('No bills found'),
                                    description: t(
                                        'Create a bill with services, appointments or room bookings.',
                                    ),
                                }}
                            />

                            <DataTablePagination
                                meta={bills.meta}
                                disabled={isLoading}
                                onPageChange={(page) => apply({ page }, true)}
                            />
                        </div>
                    </TabsContent>

                    <TabsContent value="sales" className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <Input
                                value={salesSearch}
                                onChange={(e) => setSalesSearch(e.target.value)}
                                placeholder={t(
                                    'Search medicine, service, bill no. or patient…',
                                )}
                                className="max-w-sm"
                            />
                            <div className="inline-flex rounded-md border bg-background p-0.5 text-xs">
                                {(['all', 'medicine', 'service'] as const).map(
                                    (kind) => (
                                        <button
                                            key={kind}
                                            type="button"
                                            onClick={() =>
                                                setSalesTypeFilter(kind)
                                            }
                                            className={`rounded px-3 py-1.5 font-medium capitalize transition-colors ${
                                                salesTypeFilter === kind
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            {kind === 'all'
                                                ? t('All')
                                                : kind === 'medicine'
                                                  ? t('Medicine Sales')
                                                  : t('Service Sales')}
                                        </button>
                                    ),
                                )}
                            </div>
                        </div>

                        {allSalesRows.length === 0 ? (
                            <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                                {t('No sales items found on this page.')}
                            </div>
                        ) : (
                            <div className="overflow-x-auto rounded-lg border">
                                <table className="w-full text-sm">
                                    <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                                        <tr>
                                            <th className="px-3 py-2.5">
                                                {t('Bill No.')}
                                            </th>
                                            <th className="px-3 py-2.5">
                                                {t('Patient')}
                                            </th>
                                            <th className="px-3 py-2.5">
                                                {t('Type')}
                                            </th>
                                            <th className="px-3 py-2.5">
                                                {t('Item')}
                                            </th>
                                            <th className="px-3 py-2.5 text-right">
                                                {t('Qty')}
                                            </th>
                                            <th className="px-3 py-2.5 text-right">
                                                {t('Unit Price')}
                                            </th>
                                            <th className="px-3 py-2.5 text-right">
                                                {t('Total')}
                                            </th>
                                            <th className="px-3 py-2.5 text-right">
                                                {t('Invoice')}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {allSalesRows.map((row) => (
                                            <tr
                                                key={row.id}
                                                className="hover:bg-muted/30"
                                            >
                                                <td className="px-3 py-2 font-mono text-xs">
                                                    {row.billNo}
                                                </td>
                                                <td className="px-3 py-2">
                                                    <div className="font-medium">
                                                        {row.patientName}
                                                    </div>
                                                    {row.patientNo && (
                                                        <div className="text-xs text-muted-foreground">
                                                            {row.patientNo}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-3 py-2">
                                                    <Badge variant="outline">
                                                        {row.saleType ===
                                                        'medicine'
                                                            ? t('Medicine')
                                                            : row.saleType ===
                                                                'service'
                                                              ? t('Service')
                                                              : t('Other')}
                                                    </Badge>
                                                </td>
                                                <td className="px-3 py-2">
                                                    {row.description}
                                                </td>
                                                <td className="px-3 py-2 text-right tabular-nums">
                                                    {row.quantity}
                                                </td>
                                                <td className="px-3 py-2 text-right tabular-nums">
                                                    {formatCurrency(
                                                        row.unitPrice,
                                                    )}
                                                </td>
                                                <td className="px-3 py-2 text-right font-medium tabular-nums">
                                                    {formatCurrency(
                                                        row.lineTotal,
                                                    )}
                                                </td>
                                                <td className="px-3 py-2 text-right">
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            setReceiptBill(
                                                                row.bill,
                                                            )
                                                        }
                                                        aria-label={t(
                                                            'Print Invoice',
                                                        )}
                                                    >
                                                        <Printer className="size-4" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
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

            <BillFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                statuses={statuses}
                patients={patients}
                services={services}
                medicines={medicines}
                appointments={appointments}
                roomBookings={roomBookings}
                bill={editing}
            />

            <BillDetailsSheet
                bill={detailsTarget}
                onOpenChange={(open) => {
                    if (!open) {
                        setDetailsTarget(null);
                    }
                }}
                onRecordPayment={
                    can('payment.create')
                        ? (bill) => {
                              setDetailsTarget(null);
                              setPayBill(bill);
                              setPayDialogOpen(true);
                          }
                        : undefined
                }
            />

            <CancelBillDialog
                bill={cancelTarget}
                onOpenChange={(open) => {
                    if (!open) {
                        setCancelTarget(null);
                    }
                }}
            />

            <PaymentFormDialog
                open={payDialogOpen}
                onOpenChange={setPayDialogOpen}
                bills={bills.data}
                methods={paymentMethods}
                defaultBill={payBill}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete bill?')}
                description={
                    pendingDelete
                        ? t(
                              ':name will be permanently deleted. This cannot be undone.',
                              { name: pendingDelete.bill_no },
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

BillsIndex.layout = {
    breadcrumbs: [{ title: 'Bills & Invoices', href: index() }],
};
