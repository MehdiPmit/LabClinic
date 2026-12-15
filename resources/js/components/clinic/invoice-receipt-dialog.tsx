import { usePage } from '@inertiajs/react';
import { Printer } from 'lucide-react';
import { useState } from 'react';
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
import { Separator } from '@/components/ui/separator';
import { useTranslation } from '@/hooks/use-translation';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { triggerClinicPrint } from '@/lib/print';
import { cn } from '@/lib/utils';
import type { Bill, ClinicSetting } from '@/types';

type PaperFormat = 'a4' | '80mm';

export function InvoiceReceiptDialog({
    open,
    onOpenChange,
    bill,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    bill: Bill | null;
}) {
    const { t } = useTranslation();
    const { clinicSetting } = usePage<{ clinicSetting?: ClinicSetting }>()
        .props;
    const [paperFormat, setPaperFormat] = useState<PaperFormat>('a4');

    if (!bill) {
        return null;
    }

    const clinicName = clinicSetting?.clinic_name ?? t('Diagnostic & Clinic');
    const clinicAddress = clinicSetting?.address ?? '';
    const clinicPhone = clinicSetting?.phone ?? '';
    const receiptHeader = clinicSetting?.receipt_header ?? '';
    const items = bill.items ?? [];
    const payments = bill.payments ?? [];

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader className="clinic-no-print">
                    <DialogTitle>{t('Invoice & Payment Receipt')}</DialogTitle>
                    <DialogDescription>
                        {t(
                            'Print thermal counter receipt (80mm) or full A4 invoice.',
                        )}
                    </DialogDescription>
                </DialogHeader>

                <div className="clinic-no-print flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/40 p-2">
                    <div className="flex gap-1">
                        <Button
                            type="button"
                            size="sm"
                            variant={
                                paperFormat === 'a4' ? 'default' : 'outline'
                            }
                            onClick={() => setPaperFormat('a4')}
                        >
                            {t('A4 Invoice')}
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant={
                                paperFormat === '80mm' ? 'default' : 'outline'
                            }
                            onClick={() => setPaperFormat('80mm')}
                        >
                            {t('80mm Thermal')}
                        </Button>
                    </div>
                    <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                            triggerClinicPrint(
                                paperFormat === '80mm'
                                    ? { paperWidthMm: 80 }
                                    : undefined,
                            )
                        }
                    >
                        <Printer className="mr-1.5 size-4" />
                        {t('Print Invoice')}
                    </Button>
                </div>

                <div
                    className={cn(
                        'clinic-print-sheet mx-auto w-full rounded-lg border bg-card p-5 text-sm text-card-foreground shadow-xs',
                        paperFormat === '80mm'
                            ? 'max-w-[320px] p-3 text-xs'
                            : '',
                    )}
                >
                    <div className="text-center">
                        <p className="text-lg font-bold tracking-tight">
                            {clinicName}
                        </p>
                        {clinicAddress && (
                            <p className="text-xs text-muted-foreground">
                                {clinicAddress}
                            </p>
                        )}
                        {clinicPhone && (
                            <p className="text-xs text-muted-foreground">
                                {t('Phone')}: {clinicPhone}
                            </p>
                        )}
                        {receiptHeader && (
                            <p className="mt-1 text-xs whitespace-pre-line text-muted-foreground">
                                {receiptHeader}
                            </p>
                        )}
                    </div>

                    <Separator className="my-3" />

                    <div className="grid gap-1.5 text-xs sm:grid-cols-2">
                        <div>
                            <p>
                                <span className="text-muted-foreground">
                                    {t('Bill no.')}:{' '}
                                </span>
                                <span className="font-mono font-semibold">
                                    {bill.bill_no}
                                </span>
                            </p>
                            <p>
                                <span className="text-muted-foreground">
                                    {t('Issued at')}:{' '}
                                </span>
                                {formatDateTime(bill.issued_at)}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1.5">
                                <span className="text-muted-foreground">
                                    {t('Status')}:
                                </span>
                                <Badge
                                    variant="outline"
                                    className="text-[10px]"
                                >
                                    {bill.status_label ?? bill.status}
                                </Badge>
                            </p>
                        </div>

                        <div className="sm:text-right">
                            <p className="font-semibold">
                                {bill.patient?.name ?? `#${bill.patient_id}`}
                            </p>
                            {bill.patient?.patient_no && (
                                <p className="font-mono text-muted-foreground">
                                    {bill.patient.patient_no}
                                </p>
                            )}
                            {bill.patient?.phone && (
                                <p className="font-mono text-muted-foreground">
                                    {bill.patient.phone}
                                </p>
                            )}
                        </div>
                    </div>

                    <Separator className="my-3" />

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b text-muted-foreground">
                                    <th className="py-1.5 font-medium">
                                        {t('Description')}
                                    </th>
                                    <th className="py-1.5 text-right font-medium">
                                        {t('Qty')}
                                    </th>
                                    <th className="py-1.5 text-right font-medium">
                                        {t('Rate')}
                                    </th>
                                    <th className="py-1.5 text-right font-medium">
                                        {t('Amount')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {items.map((item) => (
                                    <tr key={item.id}>
                                        <td className="py-1.5 pr-2">
                                            {item.description}
                                        </td>
                                        <td className="py-1.5 text-right tabular-nums">
                                            {item.quantity}
                                        </td>
                                        <td className="py-1.5 text-right tabular-nums">
                                            {formatCurrency(item.unit_price)}
                                        </td>
                                        <td className="py-1.5 text-right font-medium tabular-nums">
                                            {formatCurrency(item.line_total)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <Separator className="my-3" />

                    <div className="ml-auto max-w-xs space-y-1 text-xs">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">
                                {t('Subtotal')}:
                            </span>
                            <span className="tabular-nums">
                                {formatCurrency(bill.subtotal)}
                            </span>
                        </div>
                        {bill.discount > 0 && (
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    {t('Discount')}:
                                </span>
                                <span className="tabular-nums">
                                    -{formatCurrency(bill.discount)}
                                </span>
                            </div>
                        )}
                        <div className="flex justify-between border-t pt-1 text-sm font-bold">
                            <span>{t('Net Total')}:</span>
                            <span className="tabular-nums">
                                {formatCurrency(bill.total)}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">
                                {t('Paid')}:
                            </span>
                            <span className="tabular-nums">
                                {formatCurrency(bill.paid_amount)}
                            </span>
                        </div>
                        {bill.refunded_amount > 0 && (
                            <div className="flex justify-between text-destructive">
                                <span>{t('Refunded')}:</span>
                                <span className="tabular-nums">
                                    -{formatCurrency(bill.refunded_amount)}
                                </span>
                            </div>
                        )}
                        <div className="flex justify-between font-medium">
                            <span>{t('Net Paid')}:</span>
                            <span className="tabular-nums">
                                {formatCurrency(bill.net_paid)}
                            </span>
                        </div>
                        <div className="flex justify-between border-t pt-1 font-bold">
                            <span>{t('Balance due')}:</span>
                            <span
                                className={cn(
                                    'tabular-nums',
                                    bill.balance_due > 0
                                        ? 'text-destructive'
                                        : '',
                                )}
                            >
                                {formatCurrency(bill.balance_due)}
                            </span>
                        </div>
                    </div>

                    {payments.length > 0 && (
                        <>
                            <Separator className="my-3" />
                            <div className="space-y-1 text-xs">
                                <p className="font-semibold text-muted-foreground">
                                    {t('Payment Breakdown')}
                                </p>
                                {payments.map((payment) => (
                                    <div
                                        key={payment.id}
                                        className="flex items-center justify-between gap-2"
                                    >
                                        <span>
                                            <span className="font-mono">
                                                {payment.receipt_no}
                                            </span>{' '}
                                            •{' '}
                                            {payment.method_label ??
                                                payment.method}
                                            {payment.reference
                                                ? ` (${payment.reference})`
                                                : ''}
                                        </span>
                                        <span className="font-medium tabular-nums">
                                            {formatCurrency(payment.amount)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    <p className="mt-4 border-t pt-2 text-center text-[11px] text-muted-foreground">
                        {t('Thank you for choosing :clinic', {
                            clinic: clinicName,
                        })}
                    </p>
                </div>

                <DialogFooter className="clinic-no-print">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        {t('Close')}
                    </Button>
                    <Button
                        type="button"
                        onClick={() =>
                            triggerClinicPrint(
                                paperFormat === '80mm'
                                    ? { paperWidthMm: 80 }
                                    : undefined,
                            )
                        }
                    >
                        <Printer className="mr-1.5 size-4" />
                        {t('Print Invoice')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
