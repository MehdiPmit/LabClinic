import { Plus, Trash2 } from 'lucide-react';
import { type FormEvent, useMemo } from 'react';
import { Combobox, type ComboboxOption } from '@/components/app/combobox';
import InputError from '@/components/input-error';
import { ClinicStatusBadge } from '@/components/clinic/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { useZodForm } from '@/hooks/use-zod-form';
import { nowDateTimeLocalValue, toDateTimeLocalValue } from '@/lib/datetime';
import { formatCurrency, formatDateTime } from '@/lib/format';
import {
    billFormSchema,
    cancelBillFormSchema,
    paymentFormSchema,
    refundFormSchema,
    serviceFormSchema,
} from '@/lib/schemas/billing';
import {
    cancel as cancelBill,
    store as storeBill,
    update as updateBill,
} from '@/routes/bills';
import { store as storePayment } from '@/routes/payments';
import { store as storeRefund } from '@/routes/refunds';
import {
    store as storeService,
    update as updateService,
} from '@/routes/services';
import type {
    Appointment,
    Bill,
    BillStatus,
    ClinicService,
    Medicine,
    Patient,
    Payment,
    PaymentMethod,
    RoomBooking,
    SelectOption,
    ServiceStatus,
} from '@/types';

export function ServiceFormDialog({
    open,
    onOpenChange,
    statuses,
    service,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    statuses: SelectOption[];
    service?: ClinicService;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {service ? t('Edit service') : t('New service')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Manage billable clinic procedures, lab panels and service fees.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <ServiceFormContent
                        key={service?.id ?? 'create'}
                        statuses={statuses}
                        service={service}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function ServiceFormContent({
    statuses,
    service,
    onClose,
}: {
    statuses: SelectOption[];
    service?: ClinicService;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { form, errors, validate, setField } = useZodForm(
        {
            name: service?.name ?? '',
            price: service ? String(service.price) : '0.00',
            status: (service?.status ?? 'active') as ServiceStatus,
        },
        serviceFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose };
        if (service) {
            form.patch(updateService.url(service.id), options);
        } else {
            form.post(storeService.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="svc-name">{t('Service name')}</Label>
                <Input
                    id="svc-name"
                    value={form.data.name}
                    onChange={(event) => setField('name', event.target.value)}
                    autoFocus
                />
                <InputError message={errors.name} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="svc-price">{t('Price')}</Label>
                    <Input
                        id="svc-price"
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.data.price}
                        onChange={(event) =>
                            setField('price', event.target.value)
                        }
                    />
                    <InputError message={errors.price} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="svc-status">{t('Status')}</Label>
                    <Select
                        value={form.data.status}
                        onValueChange={(value) =>
                            setField('status', value as ServiceStatus)
                        }
                    >
                        <SelectTrigger id="svc-status">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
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
                    <InputError message={errors.status} />
                </div>
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {service ? t('Save changes') : t('Create service')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function BillFormDialog({
    open,
    onOpenChange,
    statuses,
    patients,
    services,
    medicines = [],
    appointments,
    roomBookings,
    bill,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    statuses: SelectOption[];
    patients: Patient[];
    services: ClinicService[];
    medicines?: Medicine[];
    appointments: Appointment[];
    roomBookings: RoomBooking[];
    bill?: Bill;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        {bill ? t('Edit bill') : t('New bill')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Assemble invoice line items from services, appointments or room bookings.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <BillFormContent
                        key={bill?.id ?? 'create'}
                        statuses={statuses}
                        patients={patients}
                        services={services}
                        medicines={medicines}
                        appointments={appointments}
                        roomBookings={roomBookings}
                        bill={bill}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function emptyBillItem() {
    return {
        service_id: '',
        appointment_id: '',
        room_booking_id: '',
        description: '',
        quantity: '1',
        unit_price: '0.00',
    };
}

function BillFormContent({
    statuses,
    patients,
    services,
    medicines = [],
    bill,
    onClose,
}: {
    statuses: SelectOption[];
    patients: Patient[];
    services: ClinicService[];
    medicines?: Medicine[];
    appointments?: Appointment[];
    roomBookings?: RoomBooking[];
    bill?: Bill;
    onClose: () => void;
}) {
    const { t } = useTranslation();

    const medicineOptions = useMemo<ComboboxOption[]>(() => {
        const active = medicines
            .filter((m) => m.status === 'active')
            .map((m) => {
                const piece =
                    m.piece_price > 0
                        ? m.piece_price
                        : m.pack_size >= 1
                          ? m.mrp_price / m.pack_size
                          : m.mrp_price;
                return {
                    value: String(m.id),
                    label: m.name,
                    description: `${t('Piece')}: ${formatCurrency(piece)} · ${t('Box')}: ${formatCurrency(m.mrp_price ?? 0)}`,
                };
            });
        return [{ value: 'none', label: t('None / custom') }, ...active];
    }, [medicines, t]);

    const serviceOptions = useMemo<ComboboxOption[]>(() => {
        const active = services
            .filter((s) => s.status === 'active')
            .map((s) => ({
                value: String(s.id),
                label: s.name,
                description: formatCurrency(s.price),
            }));
        return [{ value: 'none', label: t('Custom line') }, ...active];
    }, [services, t]);

    const { form, errors, validate, setField } = useZodForm(
        {
            patient_id: bill ? String(bill.patient_id) : '',
            bill_no: bill?.bill_no ?? '',
            status: (bill?.status ?? 'issued') as BillStatus,
            issued_at: bill
                ? toDateTimeLocalValue(bill.issued_at)
                : nowDateTimeLocalValue(),
            discount: bill ? String(bill.discount) : '0.00',
            cancel_reason: bill?.cancel_reason ?? '',
            items:
                bill?.items && bill.items.length > 0
                    ? bill.items.map((item) => ({
                          service_id: item.service_id
                              ? String(item.service_id)
                              : '',
                          appointment_id: item.appointment_id
                              ? String(item.appointment_id)
                              : '',
                          room_booking_id: item.room_booking_id
                              ? String(item.room_booking_id)
                              : '',
                          description: item.description,
                          quantity: String(item.quantity),
                          unit_price: String(item.unit_price),
                      }))
                    : [emptyBillItem()],
        },
        billFormSchema,
        t,
    );

    const updateItem = (
        index: number,
        patch: Partial<(typeof form.data.items)[number]>,
    ) => {
        const next = form.data.items.map((item, idx) =>
            idx === index ? { ...item, ...patch } : item,
        );
        setField('items', next);
    };

    const subtotal = form.data.items.reduce(
        (sum, item) =>
            sum + (Number(item.quantity) || 0) * (Number(item.unit_price) || 0),
        0,
    );
    const total = Math.max(0, subtotal - (Number(form.data.discount) || 0));

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose };
        if (bill) {
            form.patch(updateBill.url(bill.id), options);
        } else {
            form.post(storeBill.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="bill-patient">{t('Patient')}</Label>
                    <Select
                        value={form.data.patient_id}
                        onValueChange={(value) => setField('patient_id', value)}
                    >
                        <SelectTrigger id="bill-patient">
                            <SelectValue placeholder={t('Select patient')} />
                        </SelectTrigger>
                        <SelectContent>
                            {patients.map((patient) => (
                                <SelectItem
                                    key={patient.id}
                                    value={String(patient.id)}
                                >
                                    {patient.name} ({patient.patient_no})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.patient_id} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="bill-no">{t('Bill no.')}</Label>
                    <Input
                        id="bill-no"
                        value={form.data.bill_no}
                        onChange={(event) =>
                            setField('bill_no', event.target.value)
                        }
                        placeholder={t('Auto-generated if blank')}
                    />
                    <InputError message={errors.bill_no} />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <div className="grid gap-2">
                    <Label htmlFor="bill-status">{t('Status')}</Label>
                    <Select
                        value={form.data.status}
                        onValueChange={(value) =>
                            setField('status', value as BillStatus)
                        }
                    >
                        <SelectTrigger id="bill-status">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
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
                    <InputError message={errors.status} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="bill-issued">{t('Issued at')}</Label>
                    <Input
                        id="bill-issued"
                        type="datetime-local"
                        value={form.data.issued_at}
                        onChange={(event) =>
                            setField('issued_at', event.target.value)
                        }
                    />
                    <InputError message={errors.issued_at} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="bill-discount">{t('Discount')}</Label>
                    <Input
                        id="bill-discount"
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.data.discount}
                        onChange={(event) =>
                            setField('discount', event.target.value)
                        }
                    />
                    <InputError message={errors.discount} />
                </div>
            </div>

            <Separator />

            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <Label>{t('Bill items')}</Label>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                            setField('items', [
                                ...form.data.items,
                                emptyBillItem(),
                            ])
                        }
                    >
                        <Plus className="mr-1 size-4" />
                        {t('Add item')}
                    </Button>
                </div>

                <InputError message={errors.items} />

                {form.data.items.map((item, idx) => (
                    <div key={idx} className="space-y-3 rounded-lg border p-3">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-muted-foreground">
                                #{idx + 1}
                            </span>
                            {form.data.items.length > 1 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() =>
                                        setField(
                                            'items',
                                            form.data.items.filter(
                                                (_, i) => i !== idx,
                                            ),
                                        )
                                    }
                                    aria-label={t('Remove item')}
                                >
                                    <Trash2 className="size-4 text-destructive" />
                                </Button>
                            )}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="grid min-w-0 gap-1">
                                <Label>{t('Medicine')}</Label>
                                <Combobox
                                    options={medicineOptions}
                                    value="none"
                                    onValueChange={(value) => {
                                        if (value === 'none' || !value) {
                                            return;
                                        }
                                        const med = medicines.find(
                                            (m) => String(m.id) === value,
                                        );
                                        if (!med) {
                                            return;
                                        }
                                        const piece =
                                            med.piece_price > 0
                                                ? med.piece_price
                                                : med.pack_size >= 1
                                                  ? med.mrp_price /
                                                    med.pack_size
                                                  : med.mrp_price;
                                        updateItem(idx, {
                                            service_id: '',
                                            description: `Medicine: ${med.name} (${t('Single pcs')})`,
                                            unit_price: Number(
                                                piece ?? 0,
                                            ).toFixed(2),
                                        });
                                    }}
                                    placeholder={t('Select medicine…')}
                                    searchPlaceholder={t('Search medicines…')}
                                    emptyMessage={t('No medicines found.')}
                                    modal
                                />
                            </div>

                            <div className="grid min-w-0 gap-1">
                                <Label>{t('Service')}</Label>
                                <Combobox
                                    options={serviceOptions}
                                    value={item.service_id || 'none'}
                                    onValueChange={(value) => {
                                        if (value === 'none' || !value) {
                                            updateItem(idx, { service_id: '' });
                                            return;
                                        }
                                        const svc = services.find(
                                            (s) => String(s.id) === value,
                                        );
                                        updateItem(idx, {
                                            service_id: value,
                                            description:
                                                svc?.name ?? item.description,
                                            unit_price: svc
                                                ? String(svc.price)
                                                : item.unit_price,
                                        });
                                    }}
                                    placeholder={t('Select service…')}
                                    searchPlaceholder={t('Search services…')}
                                    emptyMessage={t('No services found.')}
                                    modal
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-4">
                            <div className="grid gap-1 sm:col-span-2">
                                <Label>{t('Description')}</Label>
                                <Input
                                    value={item.description}
                                    onChange={(event) =>
                                        updateItem(idx, {
                                            description: event.target.value,
                                        })
                                    }
                                    placeholder={t('Item description')}
                                />
                                <InputError
                                    message={errors[`items.${idx}.description`]}
                                />
                            </div>

                            <div className="grid gap-1">
                                <Label>{t('Qty')}</Label>
                                <Input
                                    type="number"
                                    step="0.001"
                                    min="0.001"
                                    value={item.quantity}
                                    onChange={(event) =>
                                        updateItem(idx, {
                                            quantity: event.target.value,
                                        })
                                    }
                                />
                                <InputError
                                    message={errors[`items.${idx}.quantity`]}
                                />
                            </div>

                            <div className="grid gap-1">
                                <Label>{t('Unit price')}</Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={item.unit_price}
                                    onChange={(event) =>
                                        updateItem(idx, {
                                            unit_price: event.target.value,
                                        })
                                    }
                                />
                                <InputError
                                    message={errors[`items.${idx}.unit_price`]}
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex items-center justify-end gap-6 rounded-lg bg-muted/50 px-4 py-2 text-sm">
                <span>
                    {t('Subtotal')}: <strong>{formatCurrency(subtotal)}</strong>
                </span>
                <span>
                    {t('Total')}: <strong>{formatCurrency(total)}</strong>
                </span>
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {bill ? t('Save changes') : t('Create bill')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function CancelBillDialog({
    bill,
    onOpenChange,
}: {
    bill: Bill | null;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={bill !== null} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t('Cancel bill')}</DialogTitle>
                    <DialogDescription>
                        {bill ? bill.bill_no : ''}
                    </DialogDescription>
                </DialogHeader>
                {bill && (
                    <CancelBillFormContent
                        key={bill.id}
                        bill={bill}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function CancelBillFormContent({
    bill,
    onClose,
}: {
    bill: Bill;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { form, errors, validate, setField } = useZodForm(
        {
            cancel_reason: '',
        },
        cancelBillFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        form.post(cancelBill.url(bill.id), { onSuccess: onClose });
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="bill-cancel-reason">
                    {t('Cancellation reason')}
                </Label>
                <Textarea
                    id="bill-cancel-reason"
                    value={form.data.cancel_reason}
                    onChange={(event) =>
                        setField('cancel_reason', event.target.value)
                    }
                    rows={3}
                    autoFocus
                />
                <InputError message={errors.cancel_reason} />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Close')}
                </Button>
                <Button
                    type="submit"
                    variant="destructive"
                    disabled={form.processing}
                >
                    {form.processing && <Spinner className="mr-2" />}
                    {t('Confirm cancellation')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function BillDetailsSheet({
    bill,
    onOpenChange,
    onRecordPayment,
}: {
    bill: Bill | null;
    onOpenChange: (open: boolean) => void;
    onRecordPayment?: (bill: Bill) => void;
}) {
    const { t } = useTranslation();

    return (
        <Sheet open={bill !== null} onOpenChange={onOpenChange}>
            <SheetContent className="flex flex-col gap-0 overflow-y-auto sm:max-w-md">
                {bill && (
                    <>
                        <SheetHeader>
                            <SheetTitle>{bill.bill_no}</SheetTitle>
                            <SheetDescription>
                                {bill.patient?.name ?? `#${bill.patient_id}`}
                            </SheetDescription>
                        </SheetHeader>

                        <div className="flex-1 space-y-5 px-4 pb-6">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <ClinicStatusBadge
                                    status={bill.status}
                                    label={bill.status_label}
                                />
                                {onRecordPayment &&
                                    bill.status !== 'cancelled' &&
                                    bill.balance_due > 0 && (
                                        <Button
                                            size="sm"
                                            onClick={() =>
                                                onRecordPayment(bill)
                                            }
                                        >
                                            {t('Record payment')}
                                        </Button>
                                    )}
                            </div>

                            <div className="space-y-1.5 rounded-lg border p-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        {t('Subtotal')}
                                    </span>
                                    <span>{formatCurrency(bill.subtotal)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        {t('Discount')}
                                    </span>
                                    <span>{formatCurrency(bill.discount)}</span>
                                </div>
                                <div className="flex justify-between font-medium">
                                    <span>{t('Total')}</span>
                                    <span>{formatCurrency(bill.total)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        {t('Net paid')}
                                    </span>
                                    <span>{formatCurrency(bill.net_paid)}</span>
                                </div>
                                <div className="flex justify-between font-semibold">
                                    <span>{t('Balance due')}</span>
                                    <span>
                                        {formatCurrency(bill.balance_due)}
                                    </span>
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-2">
                                <h4 className="text-sm font-semibold">
                                    {t('Line items')}
                                </h4>
                                {(bill.items ?? []).map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-start justify-between gap-3 rounded-md border p-2.5 text-sm"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-medium">
                                                {item.description}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {item.quantity} ×{' '}
                                                {formatCurrency(
                                                    item.unit_price,
                                                )}
                                            </p>
                                        </div>
                                        <span className="font-medium">
                                            {formatCurrency(item.line_total)}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            {bill.payments && bill.payments.length > 0 && (
                                <>
                                    <Separator />
                                    <div className="space-y-2">
                                        <h4 className="text-sm font-semibold">
                                            {t('Payments')}
                                        </h4>
                                        {bill.payments.map((payment) => (
                                            <div
                                                key={payment.id}
                                                className="flex items-center justify-between rounded-md border p-2.5 text-sm"
                                            >
                                                <div>
                                                    <Badge variant="outline">
                                                        {payment.receipt_no}
                                                    </Badge>
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        {payment.method_label} ·{' '}
                                                        {formatDateTime(
                                                            payment.paid_at,
                                                        )}
                                                    </p>
                                                </div>
                                                <span className="font-medium">
                                                    {formatCurrency(
                                                        payment.amount,
                                                    )}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}

export function PaymentFormDialog({
    open,
    onOpenChange,
    bills,
    methods,
    defaultBill,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    bills: Bill[];
    methods: SelectOption[];
    defaultBill?: Bill;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t('Record payment')}</DialogTitle>
                    <DialogDescription>
                        {t(
                            'Record a payment receipt and update the bill balance automatically.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <PaymentFormContent
                        key={defaultBill?.id ?? 'payment'}
                        bills={bills}
                        methods={methods}
                        defaultBill={defaultBill}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function PaymentFormContent({
    bills,
    methods,
    defaultBill,
    onClose,
}: {
    bills: Bill[];
    methods: SelectOption[];
    defaultBill?: Bill;
    onClose: () => void;
}) {
    const { t } = useTranslation();

    const { form, errors, validate, setField } = useZodForm(
        {
            bill_id: defaultBill ? String(defaultBill.id) : '',
            receipt_no: '',
            amount:
                defaultBill && defaultBill.balance_due > 0
                    ? String(defaultBill.balance_due)
                    : '',
            method: 'cash' as PaymentMethod,
            reference: '',
            paid_at: nowDateTimeLocalValue(),
        },
        paymentFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        form.post(storePayment.url(), { onSuccess: onClose });
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="pay-bill">{t('Bill')}</Label>
                <Select
                    value={form.data.bill_id}
                    onValueChange={(value) => {
                        setField('bill_id', value);
                        const selected = bills.find(
                            (b) => String(b.id) === value,
                        );
                        if (selected && selected.balance_due > 0) {
                            setField('amount', String(selected.balance_due));
                        }
                    }}
                >
                    <SelectTrigger id="pay-bill">
                        <SelectValue placeholder={t('Select bill')} />
                    </SelectTrigger>
                    <SelectContent>
                        {bills.map((bill) => (
                            <SelectItem key={bill.id} value={String(bill.id)}>
                                {bill.bill_no} —{' '}
                                {bill.patient?.name ?? `#${bill.patient_id}`} (
                                {formatCurrency(bill.balance_due)})
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.bill_id} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="pay-amount">{t('Amount')}</Label>
                    <Input
                        id="pay-amount"
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={form.data.amount}
                        onChange={(event) =>
                            setField('amount', event.target.value)
                        }
                    />
                    <InputError message={errors.amount} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="pay-method">{t('Method')}</Label>
                    <Select
                        value={form.data.method}
                        onValueChange={(value) =>
                            setField('method', value as PaymentMethod)
                        }
                    >
                        <SelectTrigger id="pay-method">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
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
                    <InputError message={errors.method} />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="pay-receipt">{t('Receipt no.')}</Label>
                    <Input
                        id="pay-receipt"
                        value={form.data.receipt_no}
                        onChange={(event) =>
                            setField('receipt_no', event.target.value)
                        }
                        placeholder={t('Auto-generated if blank')}
                    />
                    <InputError message={errors.receipt_no} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="pay-date">{t('Paid at')}</Label>
                    <Input
                        id="pay-date"
                        type="datetime-local"
                        value={form.data.paid_at}
                        onChange={(event) =>
                            setField('paid_at', event.target.value)
                        }
                    />
                    <InputError message={errors.paid_at} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="pay-ref">{t('Reference')}</Label>
                <Input
                    id="pay-ref"
                    value={form.data.reference}
                    onChange={(event) =>
                        setField('reference', event.target.value)
                    }
                    placeholder={t('Transaction / Cheque reference')}
                />
                <InputError message={errors.reference} />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {t('Record payment')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function RefundFormDialog({
    open,
    onOpenChange,
    payments,
    defaultPayment,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    payments: Payment[];
    defaultPayment?: Payment;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t('Process refund')}</DialogTitle>
                    <DialogDescription>
                        {t(
                            'Refund a payment up to its remaining refundable balance.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <RefundFormContent
                        key={defaultPayment?.id ?? 'refund'}
                        payments={payments}
                        defaultPayment={defaultPayment}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function RefundFormContent({
    payments,
    defaultPayment,
    onClose,
}: {
    payments: Payment[];
    defaultPayment?: Payment;
    onClose: () => void;
}) {
    const { t } = useTranslation();

    const { form, errors, validate, setField } = useZodForm(
        {
            payment_id: defaultPayment ? String(defaultPayment.id) : '',
            amount: defaultPayment
                ? String(defaultPayment.refundable_amount)
                : '',
            reason: '',
            reference: '',
            refunded_at: nowDateTimeLocalValue(),
        },
        refundFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        form.post(storeRefund.url(), { onSuccess: onClose });
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="ref-pay">{t('Payment')}</Label>
                <Select
                    value={form.data.payment_id}
                    onValueChange={(value) => {
                        setField('payment_id', value);
                        const selected = payments.find(
                            (p) => String(p.id) === value,
                        );
                        if (selected) {
                            setField(
                                'amount',
                                String(selected.refundable_amount),
                            );
                        }
                    }}
                >
                    <SelectTrigger id="ref-pay">
                        <SelectValue placeholder={t('Select payment')} />
                    </SelectTrigger>
                    <SelectContent>
                        {payments.map((payment) => (
                            <SelectItem
                                key={payment.id}
                                value={String(payment.id)}
                            >
                                {payment.receipt_no} —{' '}
                                {formatCurrency(payment.refundable_amount)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.payment_id} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="ref-amount">{t('Amount')}</Label>
                    <Input
                        id="ref-amount"
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={form.data.amount}
                        onChange={(event) =>
                            setField('amount', event.target.value)
                        }
                    />
                    <InputError message={errors.amount} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="ref-date">{t('Refunded at')}</Label>
                    <Input
                        id="ref-date"
                        type="datetime-local"
                        value={form.data.refunded_at}
                        onChange={(event) =>
                            setField('refunded_at', event.target.value)
                        }
                    />
                    <InputError message={errors.refunded_at} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="ref-reason">{t('Reason')}</Label>
                <Textarea
                    id="ref-reason"
                    value={form.data.reason}
                    onChange={(event) => setField('reason', event.target.value)}
                    rows={2}
                />
                <InputError message={errors.reason} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="ref-reference">{t('Reference')}</Label>
                <Input
                    id="ref-reference"
                    value={form.data.reference}
                    onChange={(event) =>
                        setField('reference', event.target.value)
                    }
                />
                <InputError message={errors.reference} />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {t('Process refund')}
                </Button>
            </DialogFooter>
        </form>
    );
}
