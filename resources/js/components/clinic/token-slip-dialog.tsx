import { usePage } from '@inertiajs/react';
import { Printer, Scissors } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { formatCurrency, formatDateTime, formatTime } from '@/lib/format';
import { triggerClinicPrint } from '@/lib/print';
import { cn } from '@/lib/utils';
import type { Appointment, Bill, ClinicSetting } from '@/types';

type PrintCopyMode = 'both' | 'doctor' | 'patient';
type PosPaperSize = '80mm' | '58mm';

export function TokenSlipDialog({
    open,
    onOpenChange,
    appointment,
    bill,
    isNewPatient = false,
    resolvedFollowUps = 0,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    appointment: Appointment | null;
    bill?: Bill | null;
    isNewPatient?: boolean;
    resolvedFollowUps?: number;
}) {
    const { t } = useTranslation();
    const { clinicSetting } = usePage<{ clinicSetting?: ClinicSetting }>()
        .props;
    const [copyMode, setCopyMode] = useState<PrintCopyMode>('both');
    const [paperSize, setPaperSize] = useState<PosPaperSize>('80mm');

    if (!appointment) {
        return null;
    }

    const clinicName = clinicSetting?.clinic_name ?? t('Diagnostic & Clinic');
    const clinicAddress = clinicSetting?.address ?? '';
    const clinicPhone = clinicSetting?.phone ?? '';
    const doctorName =
        appointment.doctor?.user?.name ?? `#${appointment.doctor_id}`;
    const departmentName = appointment.doctor?.department?.name ?? '';
    const patientName =
        appointment.patient?.name ?? `#${appointment.patient_id}`;
    const patientNo = appointment.patient?.patient_no ?? '';
    const patientPhone = appointment.patient?.phone ?? '';
    const patientAge = appointment.patient?.reported_age;
    const fee = appointment.booked_fee ?? appointment.doctor?.visit_fee ?? 0;

    const handlePosPrint = () => {
        triggerClinicPrint({
            paperWidthMm: paperSize === '58mm' ? 58 : 80,
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader className="clinic-no-print">
                    <DialogTitle>{t('Serial Token Slip')}</DialogTitle>
                    <DialogDescription>
                        {t(
                            'Print thermal POS token slip (80mm or 58mm) for doctor chamber and patient.',
                        )}
                    </DialogDescription>
                </DialogHeader>

                <div className="clinic-no-print flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/40 p-2">
                    <div className="flex flex-wrap gap-1">
                        <Button
                            type="button"
                            size="sm"
                            variant={
                                copyMode === 'both' ? 'default' : 'outline'
                            }
                            onClick={() => setCopyMode('both')}
                        >
                            {t('Both Slips')}
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant={
                                copyMode === 'patient' ? 'default' : 'outline'
                            }
                            onClick={() => setCopyMode('patient')}
                        >
                            {t('Patient Copy')}
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant={
                                copyMode === 'doctor' ? 'default' : 'outline'
                            }
                            onClick={() => setCopyMode('doctor')}
                        >
                            {t('Doctor Copy')}
                        </Button>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                        <Button
                            type="button"
                            size="sm"
                            variant={
                                paperSize === '80mm' ? 'secondary' : 'ghost'
                            }
                            onClick={() => setPaperSize('80mm')}
                        >
                            {t('80mm POS')}
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant={
                                paperSize === '58mm' ? 'secondary' : 'ghost'
                            }
                            onClick={() => setPaperSize('58mm')}
                        >
                            {t('58mm POS')}
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            onClick={handlePosPrint}
                        >
                            <Printer className="mr-1.5 size-4" />
                            {t('Print POS Token')}
                        </Button>
                    </div>
                </div>

                <div className="flex flex-col items-center gap-4 py-1">
                    {(copyMode === 'both' || copyMode === 'patient') && (
                        <PosTokenSlipCard
                            copyTitle={t('Patient Copy • Token Slip')}
                            paperSize={paperSize}
                            clinicName={clinicName}
                            clinicAddress={clinicAddress}
                            clinicPhone={clinicPhone}
                            appointment={appointment}
                            bill={bill}
                            isNewPatient={isNewPatient}
                            resolvedFollowUps={resolvedFollowUps}
                            patientName={patientName}
                            patientNo={patientNo}
                            patientPhone={patientPhone}
                            patientAge={patientAge}
                            doctorName={doctorName}
                            departmentName={departmentName}
                            fee={fee}
                            showNotesBox={false}
                        />
                    )}

                    {copyMode === 'both' && (
                        <div className="clinic-no-print flex w-full max-w-[300px] items-center gap-2 text-[10px] tracking-widest text-muted-foreground uppercase">
                            <div className="h-px flex-1 border-t border-dashed border-border" />
                            <Scissors className="size-3" />
                            <span>{t('Cut / Tear Here')}</span>
                            <div className="h-px flex-1 border-t border-dashed border-border" />
                        </div>
                    )}

                    {(copyMode === 'both' || copyMode === 'doctor') && (
                        <PosTokenSlipCard
                            copyTitle={t('Doctor Copy • Chamber Slip')}
                            paperSize={paperSize}
                            clinicName={clinicName}
                            clinicAddress={clinicAddress}
                            clinicPhone={clinicPhone}
                            appointment={appointment}
                            bill={bill}
                            isNewPatient={isNewPatient}
                            resolvedFollowUps={resolvedFollowUps}
                            patientName={patientName}
                            patientNo={patientNo}
                            patientPhone={patientPhone}
                            patientAge={patientAge}
                            doctorName={doctorName}
                            departmentName={departmentName}
                            fee={fee}
                            showNotesBox
                        />
                    )}
                </div>

                <DialogFooter className="clinic-no-print">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        {t('Close')}
                    </Button>
                    <Button type="button" onClick={handlePosPrint}>
                        <Printer className="mr-1.5 size-4" />
                        {t('Print POS Token')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function PosTokenSlipCard({
    copyTitle,
    paperSize,
    clinicName,
    clinicAddress,
    clinicPhone,
    appointment,
    bill,
    isNewPatient,
    resolvedFollowUps,
    patientName,
    patientNo,
    patientPhone,
    patientAge,
    doctorName,
    departmentName,
    fee,
    showNotesBox,
}: {
    copyTitle: string;
    paperSize: PosPaperSize;
    clinicName: string;
    clinicAddress: string;
    clinicPhone: string;
    appointment: Appointment;
    bill?: Bill | null;
    isNewPatient: boolean;
    resolvedFollowUps: number;
    patientName: string;
    patientNo: string;
    patientPhone: string;
    patientAge?: number | null;
    doctorName: string;
    departmentName: string;
    fee: number;
    showNotesBox: boolean;
}) {
    const { t } = useTranslation();
    const isNarrow = paperSize === '58mm';

    return (
        <div
            className={cn(
                'clinic-print-sheet w-full rounded-md border border-dashed bg-card font-mono text-card-foreground shadow-xs',
                isNarrow
                    ? 'max-w-[220px] p-2.5 text-[10px] leading-tight'
                    : 'max-w-[302px] p-3.5 text-[11px] leading-snug',
            )}
        >
            <div className="text-center">
                <p
                    className={cn(
                        'font-bold tracking-tight uppercase',
                        isNarrow ? 'text-xs' : 'text-sm',
                    )}
                >
                    {clinicName}
                </p>
                {clinicAddress && (
                    <p className="text-[10px] text-muted-foreground">
                        {clinicAddress}
                    </p>
                )}
                {clinicPhone && (
                    <p className="text-[10px] text-muted-foreground">
                        {t('Hotline')}: {clinicPhone}
                    </p>
                )}
                <p className="mt-1 inline-block border border-dashed px-2 py-0.5 text-[10px] font-semibold uppercase">
                    {copyTitle}
                </p>
            </div>

            <div className="my-2 border-t border-dashed border-border" />

            <div className="rounded border border-dashed py-2 text-center">
                <p className="text-[10px] tracking-widest text-muted-foreground uppercase">
                    {t('TOKEN')} / {t('Serial / Queue')}
                </p>
                <p
                    className={cn(
                        'font-extrabold tracking-tight tabular-nums',
                        isNarrow ? 'text-2xl' : 'text-3xl',
                    )}
                >
                    {appointment.queue_no !== null
                        ? `#${appointment.queue_no}`
                        : t('Scheduled')}
                </p>
                <p className="mt-0.5 text-[10px] font-semibold uppercase">
                    {isNewPatient ? t('New Patient') : t('Old Patient')}
                    {resolvedFollowUps > 0
                        ? ` · ${t('Follow-up Resolved')}`
                        : ''}
                </p>
            </div>

            <div className="my-2 border-t border-dashed border-border" />

            <div className="space-y-1">
                <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">
                        {t('Patient')}:
                    </span>
                    <span className="text-right font-bold">{patientName}</span>
                </div>
                {patientNo && (
                    <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">
                            {t('Patient ID')}:
                        </span>
                        <span className="text-right">{patientNo}</span>
                    </div>
                )}
                {patientPhone && (
                    <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">
                            {t('Phone')}:
                        </span>
                        <span className="text-right">{patientPhone}</span>
                    </div>
                )}
                {patientAge !== null && patientAge !== undefined && (
                    <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">
                            {t('Age')}:
                        </span>
                        <span className="text-right">
                            {patientAge} {t('yrs')}
                        </span>
                    </div>
                )}
            </div>

            <div className="my-2 border-t border-dashed border-border" />

            <div className="space-y-1">
                <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">
                        {t('Doctor')}:
                    </span>
                    <span className="text-right font-bold">{doctorName}</span>
                </div>
                {departmentName && (
                    <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">
                            {t('Department')}:
                        </span>
                        <span className="text-right">{departmentName}</span>
                    </div>
                )}
                <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">
                        {t('Visit time')}:
                    </span>
                    <span className="text-right">
                        {appointment.slot
                            ? `${formatDateTime(appointment.requested_at)} (${formatTime(appointment.slot.starts_at)})`
                            : `${formatDateTime(appointment.requested_at)} (${t('Walk-in')})`}
                    </span>
                </div>
            </div>

            <div className="my-2 border-t border-dashed border-border" />

            <div className="space-y-1">
                {bill ? (
                    <>
                        <div className="flex justify-between gap-2">
                            <span className="text-muted-foreground">
                                {t('Bill no.')}:
                            </span>
                            <span className="font-semibold">
                                {bill.bill_no}
                            </span>
                        </div>
                        {bill.discount > 0 && (
                            <div className="flex justify-between gap-2">
                                <span className="text-muted-foreground">
                                    {t('Discount')}:
                                </span>
                                <span>-{formatCurrency(bill.discount)}</span>
                            </div>
                        )}
                        <div className="flex justify-between gap-2 font-bold">
                            <span>{t('Fee Payable')}:</span>
                            <span>{formatCurrency(bill.total)}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                            <span className="text-muted-foreground">
                                {t('Paid')}:
                            </span>
                            <span>{formatCurrency(bill.net_paid)}</span>
                        </div>
                        {bill.balance_due > 0 && (
                            <div className="flex justify-between gap-2 font-bold">
                                <span>{t('Due')}:</span>
                                <span>{formatCurrency(bill.balance_due)}</span>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="flex justify-between gap-2 font-bold">
                        <span>{t('Visit fee')}:</span>
                        <span>{formatCurrency(fee)}</span>
                    </div>
                )}
            </div>

            {showNotesBox && (
                <>
                    <div className="my-2 border-t border-dashed border-border" />
                    <div className="text-[10px] text-muted-foreground">
                        {t('Vitals / Chamber Notes')}:
                        <div className="mt-1 h-10 border border-dashed" />
                    </div>
                </>
            )}

            <div className="my-2 border-t border-dashed border-border" />

            <p className="text-center text-[10px] text-muted-foreground">
                {t('Issued')}:{' '}
                {formatDateTime(
                    appointment.created_at ?? appointment.requested_at,
                )}
            </p>
        </div>
    );
}
