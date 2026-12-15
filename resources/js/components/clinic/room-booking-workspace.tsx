import { Link, router } from '@inertiajs/react';
import {
    BedDouble,
    BriefcaseMedical,
    Calendar,
    Download,
    ExternalLink,
    FileSpreadsheet,
    Pill,
    Plus,
    Receipt,
    Stethoscope,
    Trash2,
    UserCheck,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { Combobox, type ComboboxOption } from '@/components/app/combobox';
import { ClinicStatusBadge } from '@/components/clinic/status-badge';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCan } from '@/hooks/use-can';
import { useTranslation } from '@/hooks/use-translation';
import {
    fromDateTimeLocalValue,
    nowDateTimeLocalValue,
    todayDateInputValue,
} from '@/lib/datetime';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format';
import { index as billsIndex } from '@/routes/bills';
import {
    download as downloadReport,
    store as storeReport,
} from '@/routes/patient-reports';
import { discharge as dischargeBooking } from '@/routes/room-bookings';
import {
    destroy as destroyBookingMed,
    store as storeBookingMed,
} from '@/routes/room-bookings/medications';
import {
    destroy as destroyBookingService,
    store as storeBookingService,
} from '@/routes/room-bookings/services';
import type {
    Medicine,
    PaymentMethod,
    RoomBooking,
    SelectOption,
} from '@/types';
import type { ClinicService } from '@/types/billing';

type Props = {
    booking: RoomBooking | null;
    onOpenChange: (open: boolean) => void;
    medicines: Medicine[];
    services: ClinicService[];
    paymentMethods: SelectOption[];
};

export function RoomBookingWorkspaceSheet({
    booking,
    onOpenChange,
    medicines,
    services,
    paymentMethods,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState('overview');

    // Medicine form state
    const [medicineId, setMedicineId] = useState('custom');
    const [priceMode, setPriceMode] = useState<'piece' | 'box'>('piece');
    const [medicineName, setMedicineName] = useState('');
    const [dose, setDose] = useState('');
    const [frequency, setFrequency] = useState('1+0+1');
    const [quantity, setQuantity] = useState('1');
    const [unitPrice, setUnitPrice] = useState('0');
    const [instructions, setInstructions] = useState('');
    const [medSubmitting, setMedSubmitting] = useState(false);
    const [medErrors, setMedErrors] = useState<Record<string, string>>({});

    // Service form state
    const [serviceId, setServiceId] = useState('custom');
    const [serviceName, setServiceName] = useState('');
    const [serviceQuantity, setServiceQuantity] = useState('1');
    const [serviceUnitPrice, setServiceUnitPrice] = useState('0');
    const [serviceNotes, setServiceNotes] = useState('');
    const [serviceSubmitting, setServiceSubmitting] = useState(false);
    const [serviceErrors, setServiceErrors] = useState<Record<string, string>>(
        {},
    );

    // Report upload state
    const [reportTitle, setReportTitle] = useState('');
    const [reportDate, setReportDate] = useState(() => todayDateInputValue());
    const [reportFile, setReportFile] = useState<File | null>(null);
    const [reportFileInputKey, setReportFileInputKey] = useState(0);
    const [reportSubmitting, setReportSubmitting] = useState(false);
    const [reportErrors, setReportErrors] = useState<Record<string, string>>(
        {},
    );

    // Discharge & Bill state
    const [checkedOutAt, setCheckedOutAt] = useState(() =>
        nowDateTimeLocalValue(),
    );
    const [doctorFee, setDoctorFee] = useState('0');
    const [discount, setDiscount] = useState('0');
    const [collectPayment, setCollectPayment] = useState(true);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
        (paymentMethods[0]?.value as PaymentMethod | undefined) ?? 'cash',
    );
    const [paymentAmount, setPaymentAmount] = useState('0');
    const [paymentReference, setPaymentReference] = useState('');
    const [dischargeSubmitting, setDischargeSubmitting] = useState(false);
    const [dischargeErrors, setDischargeErrors] = useState<
        Record<string, string>
    >({});

    useEffect(() => {
        if (booking) {
            setCheckedOutAt(nowDateTimeLocalValue());
            setDoctorFee(
                booking.doctor?.visit_fee
                    ? String(booking.doctor.visit_fee)
                    : '0',
            );
            setDiscount('0');
            setMedErrors({});
            setServiceErrors({});
            setReportErrors({});
            setDischargeErrors({});
        }
    }, [booking?.id]);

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
                    description: `${t('Piece')}: ${formatCurrency(piece)} · ${t('Box')}: ${formatCurrency(m.mrp_price ?? 0)} (${m.pack_size ?? 1} ${t('pcs')})`,
                };
            });
        return [{ value: 'custom', label: t('Custom / unlisted') }, ...active];
    }, [medicines, t]);

    const selectedCatalogMedicine = useMemo(
        () =>
            medicineId !== 'custom'
                ? (medicines.find((m) => String(m.id) === medicineId) ?? null)
                : null,
        [medicineId, medicines],
    );

    const resolveMedicinePrice = (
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

    const serviceOptions = useMemo<ComboboxOption[]>(() => {
        const active = services
            .filter((s) => s.status === 'active')
            .map((s) => ({
                value: String(s.id),
                label: s.name,
                description: formatCurrency(s.price),
            }));
        return [{ value: 'custom', label: t('Custom / unlisted') }, ...active];
    }, [services, t]);

    const staySummary = useMemo(() => {
        if (!booking) {
            return {
                days: 1,
                roomTotal: 0,
                medsTotal: 0,
                servicesTotal: 0,
                doctorFeeNum: 0,
                discountNum: 0,
                netPayable: 0,
            };
        }
        const start = new Date(booking.checked_in_at ?? booking.starts_at);
        const end = checkedOutAt ? new Date(checkedOutAt) : new Date();
        const diffMs = Math.max(60000, end.getTime() - start.getTime());
        const days = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
        const roomTotal = Number((days * booking.daily_charge).toFixed(2));
        const medsTotal = Number(
            (booking.medications ?? [])
                .reduce((sum, item) => sum + item.line_total, 0)
                .toFixed(2),
        );
        const servicesTotal = Number(
            (booking.services ?? [])
                .reduce((sum, item) => sum + item.line_total, 0)
                .toFixed(2),
        );
        const doctorFeeNum = Math.max(0, Number(doctorFee) || 0);
        const subtotal = Number(
            (roomTotal + medsTotal + servicesTotal + doctorFeeNum).toFixed(2),
        );
        const discountNum = Math.min(
            subtotal,
            Math.max(0, Number(discount) || 0),
        );
        const netPayable = Math.max(
            0,
            Number((subtotal - discountNum).toFixed(2)),
        );

        return {
            days,
            roomTotal,
            medsTotal,
            servicesTotal,
            doctorFeeNum,
            discountNum,
            netPayable,
        };
    }, [booking, checkedOutAt, doctorFee, discount]);

    useEffect(() => {
        setPaymentAmount(staySummary.netPayable.toFixed(2));
    }, [staySummary.netPayable]);

    if (!booking) {
        return null;
    }

    const isBilled = Boolean(booking.bill_id);
    const isCancelled = booking.status === 'cancelled';
    const canModify = can('room-booking.update') && !isCancelled && !isBilled;
    const lockedReason = isBilled
        ? t(
              'This admission has already been billed — medicines and services are locked.',
          )
        : isCancelled
          ? t('Cancelled admissions cannot be modified.')
          : !can('room-booking.update')
            ? t('You do not have permission to modify this admission.')
            : null;

    const handleAddMedication = (event: FormEvent) => {
        event.preventDefault();
        setMedSubmitting(true);
        setMedErrors({});

        router.post(
            storeBookingMed.url(booking.id),
            {
                medicine_id: medicineId === 'custom' ? null : medicineId,
                medicine_name: medicineName,
                dose,
                frequency,
                quantity,
                unit_price: unitPrice,
                instructions,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setMedicineId('custom');
                    setPriceMode('piece');
                    setMedicineName('');
                    setDose('');
                    setQuantity('1');
                    setUnitPrice('0');
                    setInstructions('');
                },
                onError: (err) => setMedErrors(err),
                onFinish: () => setMedSubmitting(false),
            },
        );
    };

    const handleDeleteMedication = (medicationId: number) => {
        router.delete(
            destroyBookingMed.url({
                roomBooking: booking.id,
                medication: medicationId,
            }),
            { preserveScroll: true },
        );
    };

    const handleAddService = (event: FormEvent) => {
        event.preventDefault();
        setServiceSubmitting(true);
        setServiceErrors({});

        router.post(
            storeBookingService.url(booking.id),
            {
                service_id: serviceId === 'custom' ? null : serviceId,
                service_name: serviceName,
                quantity: serviceQuantity,
                unit_price: serviceUnitPrice,
                notes: serviceNotes,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setServiceId('custom');
                    setServiceName('');
                    setServiceQuantity('1');
                    setServiceUnitPrice('0');
                    setServiceNotes('');
                },
                onError: (err) => setServiceErrors(err),
                onFinish: () => setServiceSubmitting(false),
            },
        );
    };

    const handleDeleteService = (serviceItemId: number) => {
        router.delete(
            destroyBookingService.url({
                roomBooking: booking.id,
                serviceItem: serviceItemId,
            }),
            { preserveScroll: true },
        );
    };

    const handleUploadReport = (event: FormEvent) => {
        event.preventDefault();
        setReportErrors({});
        if (!reportFile) {
            setReportErrors({ file: t('Please select a file to upload.') });
            return;
        }
        setReportSubmitting(true);

        router.post(
            storeReport.url(),
            {
                patient_id: booking.patient_id,
                room_booking_id: booking.id,
                title: reportTitle,
                report_date: reportDate,
                file: reportFile,
                redirect_to: 'room-bookings',
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setReportTitle('');
                    setReportFile(null);
                    setReportFileInputKey((prev) => prev + 1);
                },
                onError: (err) => setReportErrors(err),
                onFinish: () => setReportSubmitting(false),
            },
        );
    };

    const handleDischarge = (event: FormEvent) => {
        event.preventDefault();
        setDischargeSubmitting(true);
        setDischargeErrors({});

        router.post(
            dischargeBooking.url(booking.id),
            {
                checked_out_at: fromDateTimeLocalValue(checkedOutAt),
                doctor_fee: doctorFee,
                discount,
                collect_payment: collectPayment,
                payment_amount: collectPayment ? paymentAmount : 0,
                payment_method: paymentMethod,
                payment_reference: paymentReference,
            },
            {
                preserveScroll: true,
                onError: (err) => setDischargeErrors(err),
                onFinish: () => setDischargeSubmitting(false),
            },
        );
    };

    return (
        <Sheet open={booking !== null} onOpenChange={onOpenChange}>
            <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
                <SheetHeader className="border-b pb-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
                        <div>
                            <SheetTitle className="flex items-center gap-2">
                                <BedDouble className="size-4 text-primary" />
                                {booking.patient?.name ??
                                    `#${booking.patient_id}`}
                            </SheetTitle>
                            <SheetDescription>
                                {booking.patient?.patient_no
                                    ? `${booking.patient.patient_no} · `
                                    : ''}
                                {t('Room')}{' '}
                                {booking.room?.room_no ?? `#${booking.room_id}`}
                                {booking.bed ? ` / ${booking.bed.bed_no}` : ''}
                                {' · '}
                                {formatCurrency(booking.daily_charge)}/
                                {t('day')}
                            </SheetDescription>
                        </div>
                        <ClinicStatusBadge
                            status={booking.status}
                            label={booking.status_label}
                        />
                    </div>
                </SheetHeader>

                <div className="p-4">
                    <Tabs
                        value={activeTab}
                        onValueChange={setActiveTab}
                        className="space-y-4"
                    >
                        <TabsList className="grid w-full grid-cols-5">
                            <TabsTrigger value="overview">
                                {t('Overview')}
                            </TabsTrigger>
                            <TabsTrigger value="medicines">
                                {t('Medicines')} (
                                {(booking.medications ?? []).length})
                            </TabsTrigger>
                            <TabsTrigger value="services">
                                {t('Services')} (
                                {(booking.services ?? []).length})
                            </TabsTrigger>
                            <TabsTrigger value="reports">
                                {t('Reports')} ({(booking.reports ?? []).length}
                                )
                            </TabsTrigger>
                            <TabsTrigger value="discharge">
                                {t('Bill & Discharge')}
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="overview" className="space-y-4">
                            <div className="grid gap-3 rounded-lg border p-4 text-sm sm:grid-cols-2">
                                <div>
                                    <span className="text-xs text-muted-foreground">
                                        {t('Patient')}
                                    </span>
                                    <p className="font-medium">
                                        {booking.patient?.name}
                                    </p>
                                    {booking.patient?.phone && (
                                        <p className="text-xs text-muted-foreground">
                                            {booking.patient.phone}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <span className="text-xs text-muted-foreground">
                                        {t('Assigned Doctor')}
                                    </span>
                                    <p className="flex items-center gap-1.5 font-medium">
                                        <Stethoscope className="size-3.5 text-primary" />
                                        {booking.doctor?.user?.name ??
                                            t('Unassigned')}
                                    </p>
                                    {booking.doctor?.department?.name && (
                                        <p className="text-xs text-muted-foreground">
                                            {booking.doctor.department.name}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <span className="text-xs text-muted-foreground">
                                        {t('Check-in / Start')}
                                    </span>
                                    <p className="font-medium">
                                        {formatDateTime(
                                            booking.checked_in_at ??
                                                booking.starts_at,
                                        )}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-xs text-muted-foreground">
                                        {t('Per-Day Rate')}
                                    </span>
                                    <p className="font-medium">
                                        {formatCurrency(booking.daily_charge)} /{' '}
                                        {t('day')}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                <div className="rounded-lg border bg-muted/30 p-3">
                                    <span className="text-xs text-muted-foreground">
                                        {t('Estimated Stay')}
                                    </span>
                                    <p className="text-lg font-semibold">
                                        {staySummary.days} {t('day(s)')}
                                    </p>
                                </div>
                                <div className="rounded-lg border bg-muted/30 p-3">
                                    <span className="text-xs text-muted-foreground">
                                        {t('Room Charge')}
                                    </span>
                                    <p className="text-lg font-semibold">
                                        {formatCurrency(staySummary.roomTotal)}
                                    </p>
                                </div>
                                <div className="rounded-lg border bg-muted/30 p-3">
                                    <span className="text-xs text-muted-foreground">
                                        {t('Medicines')}
                                    </span>
                                    <p className="text-lg font-semibold">
                                        {formatCurrency(staySummary.medsTotal)}
                                    </p>
                                </div>
                                <div className="rounded-lg border bg-muted/30 p-3">
                                    <span className="text-xs text-muted-foreground">
                                        {t('Services')}
                                    </span>
                                    <p className="text-lg font-semibold">
                                        {formatCurrency(
                                            staySummary.servicesTotal,
                                        )}
                                    </p>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="medicines" className="space-y-4">
                            {!canModify && lockedReason && (
                                <div className="rounded-lg border bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground">
                                    {lockedReason}
                                </div>
                            )}
                            {canModify && (
                                <form
                                    onSubmit={handleAddMedication}
                                    className="space-y-3 rounded-lg border bg-muted/20 p-3.5"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-1.5 text-sm font-semibold">
                                            <Pill className="size-4 text-primary" />
                                            {t('Add Inpatient Medicine')}
                                        </div>
                                        <div className="inline-flex rounded-md border bg-background p-0.5 text-xs">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setPriceMode('piece');
                                                    if (
                                                        selectedCatalogMedicine
                                                    ) {
                                                        setUnitPrice(
                                                            String(
                                                                resolveMedicinePrice(
                                                                    selectedCatalogMedicine,
                                                                    'piece',
                                                                ),
                                                            ),
                                                        );
                                                    }
                                                }}
                                                className={`rounded px-2 py-1 font-medium transition-colors ${
                                                    priceMode === 'piece'
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'text-muted-foreground hover:text-foreground'
                                                }`}
                                            >
                                                {t('Single pcs')}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setPriceMode('box');
                                                    if (
                                                        selectedCatalogMedicine
                                                    ) {
                                                        setUnitPrice(
                                                            String(
                                                                resolveMedicinePrice(
                                                                    selectedCatalogMedicine,
                                                                    'box',
                                                                ),
                                                            ),
                                                        );
                                                    }
                                                }}
                                                className={`rounded px-2 py-1 font-medium transition-colors ${
                                                    priceMode === 'box'
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'text-muted-foreground hover:text-foreground'
                                                }`}
                                            >
                                                {t('Full box')}
                                                {selectedCatalogMedicine &&
                                                selectedCatalogMedicine.pack_size >
                                                    1
                                                    ? ` (${selectedCatalogMedicine.pack_size} ${t('pcs')})`
                                                    : ''}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <div className="grid min-w-0 gap-1">
                                            <Label>
                                                {t('Catalog medicine')}
                                            </Label>
                                            <Combobox
                                                options={medicineOptions}
                                                value={medicineId}
                                                onValueChange={(val) => {
                                                    setMedicineId(val);
                                                    if (val !== 'custom') {
                                                        const found =
                                                            medicines.find(
                                                                (m) =>
                                                                    String(
                                                                        m.id,
                                                                    ) === val,
                                                            );
                                                        if (found) {
                                                            setMedicineName(
                                                                found.name,
                                                            );
                                                            setUnitPrice(
                                                                String(
                                                                    resolveMedicinePrice(
                                                                        found,
                                                                        priceMode,
                                                                    ),
                                                                ),
                                                            );
                                                        }
                                                    }
                                                }}
                                                placeholder={t(
                                                    'Select medicine…',
                                                )}
                                                searchPlaceholder={t(
                                                    'Search medicines…',
                                                )}
                                                emptyMessage={t(
                                                    'No medicines found.',
                                                )}
                                                modal
                                            />
                                        </div>
                                        <div className="grid min-w-0 gap-1">
                                            <Label>{t('Medicine name')}</Label>
                                            <Input
                                                value={medicineName}
                                                onChange={(e) =>
                                                    setMedicineName(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder={t(
                                                    'e.g. Ceftriaxone 1g IV',
                                                )}
                                            />
                                            <InputError
                                                message={
                                                    medErrors.medicine_name
                                                }
                                            />
                                        </div>
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-4">
                                        <div className="grid gap-1">
                                            <Label>{t('Dose')}</Label>
                                            <Input
                                                value={dose}
                                                onChange={(e) =>
                                                    setDose(e.target.value)
                                                }
                                                placeholder={t('1 vial')}
                                            />
                                        </div>
                                        <div className="grid gap-1">
                                            <Label>{t('Frequency')}</Label>
                                            <Input
                                                value={frequency}
                                                onChange={(e) =>
                                                    setFrequency(e.target.value)
                                                }
                                                placeholder={t('1+0+1')}
                                            />
                                        </div>
                                        <div className="grid gap-1">
                                            <Label>{t('Qty')}</Label>
                                            <Input
                                                type="number"
                                                min="0.01"
                                                step="0.01"
                                                value={quantity}
                                                onChange={(e) =>
                                                    setQuantity(e.target.value)
                                                }
                                            />
                                            <InputError
                                                message={medErrors.quantity}
                                            />
                                        </div>
                                        <div className="grid gap-1">
                                            <Label>
                                                {t('Unit price (MRP)')}
                                            </Label>
                                            <Input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={unitPrice}
                                                onChange={(e) =>
                                                    setUnitPrice(e.target.value)
                                                }
                                            />
                                            <InputError
                                                message={medErrors.unit_price}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-end gap-2">
                                        <div className="grid min-w-0 flex-1 gap-1">
                                            <Label>{t('Instructions')}</Label>
                                            <Input
                                                value={instructions}
                                                onChange={(e) =>
                                                    setInstructions(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder={t(
                                                    'IV slow push every 12h',
                                                )}
                                            />
                                        </div>
                                        <div className="px-2 py-1.5 text-xs text-muted-foreground">
                                            {t('Total')}:{' '}
                                            <span className="font-semibold text-foreground">
                                                {formatCurrency(
                                                    (Number(quantity) || 0) *
                                                        (Number(unitPrice) ||
                                                            0),
                                                )}
                                            </span>
                                        </div>
                                        <Button
                                            type="submit"
                                            size="sm"
                                            disabled={medSubmitting}
                                        >
                                            {medSubmitting ? (
                                                <Spinner className="mr-1.5" />
                                            ) : (
                                                <Plus className="mr-1.5 size-4" />
                                            )}
                                            {t('Add')}
                                        </Button>
                                    </div>
                                </form>
                            )}

                            {(booking.medications ?? []).length === 0 ? (
                                <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                    {t(
                                        'No medicines recorded for this admission yet.',
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {(booking.medications ?? []).map((med) => (
                                        <div
                                            key={med.id}
                                            className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm"
                                        >
                                            <div className="min-w-0">
                                                <p className="font-medium">
                                                    {med.medicine_name}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {[
                                                        med.dose,
                                                        med.frequency,
                                                        med.instructions,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(' · ')}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="text-right text-xs">
                                                    <div className="font-medium">
                                                        {formatCurrency(
                                                            med.line_total,
                                                        )}
                                                    </div>
                                                    <div className="text-muted-foreground">
                                                        {med.quantity} ×{' '}
                                                        {formatCurrency(
                                                            med.unit_price,
                                                        )}
                                                    </div>
                                                </div>
                                                {canModify && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() =>
                                                            handleDeleteMedication(
                                                                med.id,
                                                            )
                                                        }
                                                        aria-label={t('Delete')}
                                                    >
                                                        <Trash2 className="size-4 text-destructive" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </TabsContent>

                        <TabsContent value="services" className="space-y-4">
                            {!canModify && lockedReason && (
                                <div className="rounded-lg border bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground">
                                    {lockedReason}
                                </div>
                            )}
                            {canModify && (
                                <form
                                    onSubmit={handleAddService}
                                    className="space-y-3 rounded-lg border bg-muted/20 p-3.5"
                                >
                                    <div className="flex items-center gap-1.5 text-sm font-semibold">
                                        <BriefcaseMedical className="size-4 text-primary" />
                                        {t('Add Service / Procedure')}
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <div className="grid min-w-0 gap-1">
                                            <Label>
                                                {t('Catalog service')}
                                            </Label>
                                            <Combobox
                                                options={serviceOptions}
                                                value={serviceId}
                                                onValueChange={(val) => {
                                                    setServiceId(val);
                                                    if (val !== 'custom') {
                                                        const found =
                                                            services.find(
                                                                (s) =>
                                                                    String(
                                                                        s.id,
                                                                    ) === val,
                                                            );
                                                        if (found) {
                                                            setServiceName(
                                                                found.name,
                                                            );
                                                            setServiceUnitPrice(
                                                                String(
                                                                    found.price ??
                                                                        0,
                                                                ),
                                                            );
                                                        }
                                                    }
                                                }}
                                                placeholder={t(
                                                    'Select service…',
                                                )}
                                                searchPlaceholder={t(
                                                    'Search services…',
                                                )}
                                                emptyMessage={t(
                                                    'No services found.',
                                                )}
                                                modal
                                            />
                                        </div>
                                        <div className="grid min-w-0 gap-1">
                                            <Label>{t('Service name')}</Label>
                                            <Input
                                                value={serviceName}
                                                onChange={(e) =>
                                                    setServiceName(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder={t(
                                                    'e.g. Oxygen Therapy / ECG',
                                                )}
                                            />
                                            <InputError
                                                message={
                                                    serviceErrors.service_name
                                                }
                                            />
                                        </div>
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <div className="grid gap-1">
                                            <Label>{t('Qty')}</Label>
                                            <Input
                                                type="number"
                                                min="0.01"
                                                step="0.01"
                                                value={serviceQuantity}
                                                onChange={(e) =>
                                                    setServiceQuantity(
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={serviceErrors.quantity}
                                            />
                                        </div>
                                        <div className="grid gap-1">
                                            <Label>{t('Unit price')}</Label>
                                            <Input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={serviceUnitPrice}
                                                onChange={(e) =>
                                                    setServiceUnitPrice(
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={
                                                    serviceErrors.unit_price
                                                }
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-end gap-2">
                                        <div className="grid min-w-0 flex-1 gap-1">
                                            <Label>{t('Notes')}</Label>
                                            <Input
                                                value={serviceNotes}
                                                onChange={(e) =>
                                                    setServiceNotes(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder={t('Optional')}
                                            />
                                        </div>
                                        <div className="px-2 py-1.5 text-xs text-muted-foreground">
                                            {t('Total')}:{' '}
                                            <span className="font-semibold text-foreground">
                                                {formatCurrency(
                                                    (Number(serviceQuantity) ||
                                                        0) *
                                                        (Number(
                                                            serviceUnitPrice,
                                                        ) || 0),
                                                )}
                                            </span>
                                        </div>
                                        <Button
                                            type="submit"
                                            size="sm"
                                            disabled={serviceSubmitting}
                                        >
                                            {serviceSubmitting ? (
                                                <Spinner className="mr-1.5" />
                                            ) : (
                                                <Plus className="mr-1.5 size-4" />
                                            )}
                                            {t('Add')}
                                        </Button>
                                    </div>
                                </form>
                            )}

                            {(booking.services ?? []).length === 0 ? (
                                <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                    {t(
                                        'No services recorded for this admission yet.',
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {(booking.services ?? []).map((srv) => (
                                        <div
                                            key={srv.id}
                                            className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm"
                                        >
                                            <div className="min-w-0">
                                                <p className="font-medium">
                                                    {srv.service_name}
                                                </p>
                                                {srv.notes && (
                                                    <p className="text-xs text-muted-foreground">
                                                        {srv.notes}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="text-right text-xs">
                                                    <div className="font-medium">
                                                        {formatCurrency(
                                                            srv.line_total,
                                                        )}
                                                    </div>
                                                    <div className="text-muted-foreground">
                                                        {srv.quantity} ×{' '}
                                                        {formatCurrency(
                                                            srv.unit_price,
                                                        )}
                                                    </div>
                                                </div>
                                                {canModify && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() =>
                                                            handleDeleteService(
                                                                srv.id,
                                                            )
                                                        }
                                                        aria-label={t('Delete')}
                                                    >
                                                        <Trash2 className="size-4 text-destructive" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </TabsContent>

                        <TabsContent value="reports" className="space-y-4">
                            {can('patient-report.create') && (
                                <form
                                    onSubmit={handleUploadReport}
                                    className="space-y-3 rounded-lg border bg-muted/20 p-3.5"
                                >
                                    <div className="flex items-center gap-1.5 text-sm font-semibold">
                                        <FileSpreadsheet className="size-4 text-primary" />
                                        {t('Upload Lab / Diagnostic Report')}
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <div className="grid gap-1">
                                            <Label>{t('Title')}</Label>
                                            <Input
                                                value={reportTitle}
                                                onChange={(e) =>
                                                    setReportTitle(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder={t(
                                                    'e.g. CBC Panel',
                                                )}
                                            />
                                            <InputError
                                                message={reportErrors.title}
                                            />
                                        </div>
                                        <div className="grid gap-1">
                                            <Label>{t('Report date')}</Label>
                                            <Input
                                                type="date"
                                                value={reportDate}
                                                onChange={(e) =>
                                                    setReportDate(
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={
                                                    reportErrors.report_date
                                                }
                                            />
                                        </div>
                                    </div>
                                    <div className="flex items-end gap-2">
                                        <div className="grid flex-1 gap-1">
                                            <Label>{t('File')}</Label>
                                            <Input
                                                key={reportFileInputKey}
                                                type="file"
                                                onChange={(e) => {
                                                    const file =
                                                        e.target.files?.[0] ??
                                                        null;
                                                    setReportFile(file);
                                                    if (
                                                        file &&
                                                        !reportTitle.trim()
                                                    ) {
                                                        setReportTitle(
                                                            file.name.replace(
                                                                /\.[^/.]+$/,
                                                                '',
                                                            ),
                                                        );
                                                    }
                                                }}
                                            />
                                            <InputError
                                                message={
                                                    reportErrors.file ??
                                                    reportErrors.patient_id ??
                                                    reportErrors.room_booking_id
                                                }
                                            />
                                        </div>
                                        <Button
                                            type="submit"
                                            size="sm"
                                            disabled={reportSubmitting}
                                        >
                                            {reportSubmitting && (
                                                <Spinner className="mr-1.5" />
                                            )}
                                            {t('Upload')}
                                        </Button>
                                    </div>
                                </form>
                            )}

                            {(booking.reports ?? []).length === 0 ? (
                                <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                    {t(
                                        'No reports uploaded for this admission yet.',
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {(booking.reports ?? []).map((rep) => (
                                        <div
                                            key={rep.id}
                                            className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm"
                                        >
                                            <div>
                                                <p className="font-medium">
                                                    {rep.title}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    <Calendar className="mr-1 inline size-3" />
                                                    {formatDate(
                                                        rep.report_date,
                                                    )}
                                                </p>
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                asChild
                                            >
                                                <a
                                                    href={downloadReport.url(
                                                        rep.id,
                                                    )}
                                                >
                                                    <Download className="mr-1.5 size-3.5" />
                                                    {t('Download')}
                                                </a>
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </TabsContent>

                        <TabsContent value="discharge" className="space-y-4">
                            {isCancelled ? (
                                <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                    {t(
                                        'Cancelled bookings cannot be discharged.',
                                    )}
                                </div>
                            ) : isBilled ? (
                                <div className="space-y-4 rounded-lg border p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="font-semibold">
                                                {t(
                                                    'Patient Discharged & Billed',
                                                )}
                                            </h4>
                                            <p className="text-xs text-muted-foreground">
                                                {t('Checked out')}:{' '}
                                                {formatDateTime(
                                                    booking.checked_out_at,
                                                )}
                                            </p>
                                        </div>
                                        <Badge variant="default">
                                            {t('Completed')}
                                        </Badge>
                                    </div>
                                    {booking.bill_id && (
                                        <Button asChild>
                                            <Link href={billsIndex()}>
                                                <ExternalLink className="mr-1.5 size-4" />
                                                {t('Open Bills & Print')}
                                            </Link>
                                        </Button>
                                    )}
                                </div>
                            ) : (
                                <form
                                    onSubmit={handleDischarge}
                                    className="space-y-4"
                                >
                                    <div className="space-y-2 rounded-lg border bg-muted/20 p-4 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                {t('Room Stay')} (
                                                {staySummary.days} {t('day(s)')}{' '}
                                                ×{' '}
                                                {formatCurrency(
                                                    booking.daily_charge,
                                                )}
                                                )
                                            </span>
                                            <span className="font-medium">
                                                {formatCurrency(
                                                    staySummary.roomTotal,
                                                )}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                {t('Inpatient Medicines')} (
                                                {
                                                    (booking.medications ?? [])
                                                        .length
                                                }
                                                )
                                            </span>
                                            <span className="font-medium">
                                                {formatCurrency(
                                                    staySummary.medsTotal,
                                                )}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                {t('Services & Procedures')} (
                                                {
                                                    (booking.services ?? [])
                                                        .length
                                                }
                                                )
                                            </span>
                                            <span className="font-medium">
                                                {formatCurrency(
                                                    staySummary.servicesTotal,
                                                )}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">
                                                {t('Doctor / Visit Fee')}
                                            </span>
                                            <span className="font-medium">
                                                {formatCurrency(
                                                    staySummary.doctorFeeNum,
                                                )}
                                            </span>
                                        </div>
                                        {staySummary.discountNum > 0 && (
                                            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                                                <span>{t('Discount')}</span>
                                                <span>
                                                    -
                                                    {formatCurrency(
                                                        staySummary.discountNum,
                                                    )}
                                                </span>
                                            </div>
                                        )}
                                        <Separator />
                                        <div className="flex justify-between text-base font-semibold">
                                            <span>{t('Net Payable')}</span>
                                            <span>
                                                {formatCurrency(
                                                    staySummary.netPayable,
                                                )}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-3">
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="dc-out">
                                                {t('Discharge time')}
                                            </Label>
                                            <Input
                                                id="dc-out"
                                                type="datetime-local"
                                                value={checkedOutAt}
                                                onChange={(e) =>
                                                    setCheckedOutAt(
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="dc-doc-fee">
                                                {t('Doctor fee')}
                                            </Label>
                                            <Input
                                                id="dc-doc-fee"
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={doctorFee}
                                                onChange={(e) =>
                                                    setDoctorFee(e.target.value)
                                                }
                                            />
                                        </div>
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="dc-discount">
                                                {t('Discount')}
                                            </Label>
                                            <Input
                                                id="dc-discount"
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={discount}
                                                onChange={(e) =>
                                                    setDiscount(e.target.value)
                                                }
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-3 rounded-lg border p-3.5">
                                        <div className="flex items-center gap-2">
                                            <Checkbox
                                                id="dc-collect"
                                                checked={collectPayment}
                                                onCheckedChange={(checked) =>
                                                    setCollectPayment(
                                                        Boolean(checked),
                                                    )
                                                }
                                            />
                                            <Label htmlFor="dc-collect">
                                                {t(
                                                    'Collect payment on discharge',
                                                )}
                                            </Label>
                                        </div>

                                        {collectPayment && (
                                            <div className="grid gap-3 sm:grid-cols-3">
                                                <div className="grid gap-1.5">
                                                    <Label>
                                                        {t('Payment method')}
                                                    </Label>
                                                    <Select
                                                        value={paymentMethod}
                                                        onValueChange={(v) =>
                                                            setPaymentMethod(
                                                                v as PaymentMethod,
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {paymentMethods.map(
                                                                (m) => (
                                                                    <SelectItem
                                                                        key={
                                                                            m.value
                                                                        }
                                                                        value={
                                                                            m.value
                                                                        }
                                                                    >
                                                                        {
                                                                            m.label
                                                                        }
                                                                    </SelectItem>
                                                                ),
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="grid gap-1.5">
                                                    <Label>{t('Amount')}</Label>
                                                    <Input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={paymentAmount}
                                                        onChange={(e) =>
                                                            setPaymentAmount(
                                                                e.target.value,
                                                            )
                                                        }
                                                    />
                                                </div>
                                                <div className="grid gap-1.5">
                                                    <Label>
                                                        {t('Reference')}
                                                    </Label>
                                                    <Input
                                                        value={paymentReference}
                                                        onChange={(e) =>
                                                            setPaymentReference(
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder={t(
                                                            'Optional',
                                                        )}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <InputError
                                        message={dischargeErrors.status}
                                    />

                                    <div className="flex justify-end">
                                        <Button
                                            type="submit"
                                            disabled={
                                                dischargeSubmitting ||
                                                !can('room-booking.update')
                                            }
                                        >
                                            {dischargeSubmitting ? (
                                                <Spinner className="mr-2" />
                                            ) : (
                                                <UserCheck className="mr-2 size-4" />
                                            )}
                                            <Receipt className="mr-1.5 size-4" />
                                            {t('Bill & Discharge')}
                                        </Button>
                                    </div>
                                </form>
                            )}
                        </TabsContent>
                    </Tabs>
                </div>
            </SheetContent>
        </Sheet>
    );
}
