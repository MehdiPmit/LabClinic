import {
    BedDouble,
    CalendarCheck,
    CreditCard,
    Download,
    FileText,
    HeartPulse,
    Printer,
    Receipt,
    Stethoscope,
} from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/app/empty-state';
import { PageHeader } from '@/components/app/page-header';
import { StatCard } from '@/components/app/stat-card';
import { InvoiceReceiptDialog } from '@/components/clinic/invoice-receipt-dialog';
import { ClinicStatusBadge } from '@/components/clinic/status-badge';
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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format';
import { download as downloadReport } from '@/routes/patient-reports';
import { pdf as prescriptionPdf } from '@/routes/prescriptions';
import type {
    Appointment,
    Bill,
    Consultation,
    FollowUp,
    Patient,
    PatientReport,
    Prescription,
    RoomBooking,
} from '@/types';

export type PatientPortalData = {
    patient: Patient;
    appointments: Appointment[];
    consultations: Consultation[];
    prescriptions: Prescription[];
    patientReports: PatientReport[];
    bills: Bill[];
    followUps: FollowUp[];
    roomBookings: RoomBooking[];
};

type Props = {
    portal: PatientPortalData;
};

export function PatientPortalDashboard({ portal }: Props) {
    const { t } = useTranslation();
    const [receiptBill, setReceiptBill] = useState<Bill | null>(null);

    const totalBilled = portal.bills.reduce(
        (sum, bill) => sum + Number(bill.total),
        0,
    );
    const totalPaid = portal.bills.reduce(
        (sum, bill) => sum + Number(bill.net_paid ?? bill.paid_amount),
        0,
    );
    const totalDue = portal.bills.reduce(
        (sum, bill) => sum + Number(bill.balance_due),
        0,
    );

    const allPayments = portal.bills.flatMap((bill) =>
        (bill.payments ?? []).map((payment) => ({
            ...payment,
            bill_no: bill.bill_no,
            bill,
        })),
    );

    return (
        <div className="flex h-full flex-1 flex-col gap-6 p-4">
            <PageHeader
                title={t('My Health Portal')}
                description={t(
                    'Welcome back, :name. Review your reports, prescriptions, bills, payments and visit history.',
                    { name: portal.patient.name },
                )}
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="font-mono">
                            {portal.patient.patient_no}
                        </Badge>
                        {portal.patient.blood_group ? (
                            <Badge variant="secondary">
                                {portal.patient.blood_group}
                            </Badge>
                        ) : null}
                    </div>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    label={t('Lab Reports')}
                    value={String(portal.patientReports.length)}
                    description={t('Uploaded diagnostic files')}
                    icon={FileText}
                />
                <StatCard
                    label={t('Prescriptions')}
                    value={String(portal.prescriptions.length)}
                    description={t('Issued medication plans')}
                    icon={Stethoscope}
                />
                <StatCard
                    label={t('Total Paid')}
                    value={formatCurrency(totalPaid)}
                    description={t('Across :count bills', {
                        count: portal.bills.length,
                    })}
                    icon={CreditCard}
                />
                <StatCard
                    label={t('Balance Due')}
                    value={formatCurrency(totalDue)}
                    description={t('Total billed: :amount', {
                        amount: formatCurrency(totalBilled),
                    })}
                    icon={Receipt}
                />
            </div>

            <Tabs defaultValue="overview" className="space-y-4">
                <TabsList className="flex flex-wrap">
                    <TabsTrigger value="overview">{t('Overview')}</TabsTrigger>
                    <TabsTrigger value="reports">
                        {t('Lab Reports')} ({portal.patientReports.length})
                    </TabsTrigger>
                    <TabsTrigger value="prescriptions">
                        {t('Prescriptions')} ({portal.prescriptions.length})
                    </TabsTrigger>
                    <TabsTrigger value="billing">
                        {t('Bills & Payments')} ({portal.bills.length})
                    </TabsTrigger>
                    <TabsTrigger value="history">
                        {t('Visits & Admissions')} (
                        {portal.appointments.length +
                            portal.roomBookings.length}
                        )
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                    <div className="grid gap-4 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <HeartPulse className="size-4 text-primary" />
                                    {t('Patient Profile')}
                                </CardTitle>
                                <CardDescription>
                                    {t('Personal and clinical summary')}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-2 text-sm sm:grid-cols-2">
                                <div>
                                    <span className="text-muted-foreground">
                                        {t('Patient No')}:{' '}
                                    </span>
                                    <span className="font-mono font-medium">
                                        {portal.patient.patient_no}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">
                                        {t('Phone')}:{' '}
                                    </span>
                                    <span className="font-medium">
                                        {portal.patient.phone}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">
                                        {t('Blood Group')}:{' '}
                                    </span>
                                    <span className="font-medium">
                                        {portal.patient.blood_group ?? '—'}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">
                                        {t('Birth Date')}:{' '}
                                    </span>
                                    <span className="font-medium">
                                        {portal.patient.birth_date
                                            ? formatDate(
                                                  portal.patient.birth_date,
                                              )
                                            : '—'}
                                    </span>
                                </div>
                                {portal.patient.address ? (
                                    <div className="sm:col-span-2">
                                        <span className="text-muted-foreground">
                                            {t('Address')}:{' '}
                                        </span>
                                        <span>{portal.patient.address}</span>
                                    </div>
                                ) : null}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <CalendarCheck className="size-4 text-primary" />
                                    {t('Upcoming Follow-ups')}
                                </CardTitle>
                                <CardDescription>
                                    {t('Scheduled return visits')}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {portal.followUps.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">
                                        {t('No follow-up visits scheduled.')}
                                    </p>
                                ) : (
                                    <div className="space-y-2">
                                        {portal.followUps
                                            .slice(0, 4)
                                            .map((followUp) => (
                                                <div
                                                    key={followUp.id}
                                                    className="flex items-center justify-between rounded-md border p-2.5 text-sm"
                                                >
                                                    <div>
                                                        <p className="font-medium">
                                                            {formatDate(
                                                                followUp.visit_date,
                                                            )}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {followUp
                                                                .consultation
                                                                ?.appointment
                                                                ?.doctor?.user
                                                                ?.name ??
                                                                t('Doctor')}
                                                        </p>
                                                    </div>
                                                    <ClinicStatusBadge
                                                        status={followUp.status}
                                                    />
                                                </div>
                                            ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="reports">
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                {t('Lab & Diagnostic Reports')}
                            </CardTitle>
                            <CardDescription>
                                {t(
                                    'Download your uploaded diagnostic and pathology reports.',
                                )}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {portal.patientReports.length === 0 ? (
                                <EmptyState
                                    icon={FileText}
                                    title={t('No reports yet')}
                                    description={t(
                                        'Your diagnostic reports will appear here once uploaded.',
                                    )}
                                />
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>{t('Title')}</TableHead>
                                            <TableHead>
                                                {t('Report Date')}
                                            </TableHead>
                                            <TableHead>{t('Doctor')}</TableHead>
                                            <TableHead className="text-right">
                                                {t('Download')}
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {portal.patientReports.map((report) => (
                                            <TableRow key={report.id}>
                                                <TableCell className="font-medium">
                                                    {report.title}
                                                </TableCell>
                                                <TableCell>
                                                    {formatDate(
                                                        report.report_date,
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {report.consultation
                                                        ?.appointment?.doctor
                                                        ?.user?.name ?? '—'}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        asChild
                                                    >
                                                        <a
                                                            href={downloadReport.url(
                                                                report.id,
                                                            )}
                                                        >
                                                            <Download className="mr-1.5 size-3.5" />
                                                            {t('Download')}
                                                        </a>
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="prescriptions">
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('Prescriptions')}</CardTitle>
                            <CardDescription>
                                {t(
                                    'View your issued prescriptions and print or download PDFs.',
                                )}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {portal.prescriptions.length === 0 ? (
                                <EmptyState
                                    icon={Stethoscope}
                                    title={t('No prescriptions yet')}
                                    description={t(
                                        'Prescriptions issued during consultations will appear here.',
                                    )}
                                />
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>
                                                {t('Prescription No')}
                                            </TableHead>
                                            <TableHead>
                                                {t('Issued At')}
                                            </TableHead>
                                            <TableHead>{t('Doctor')}</TableHead>
                                            <TableHead>{t('Status')}</TableHead>
                                            <TableHead className="text-right">
                                                {t('PDF')}
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {portal.prescriptions.map((rx) => (
                                            <TableRow key={rx.id}>
                                                <TableCell className="font-mono font-medium">
                                                    {rx.prescription_no}
                                                </TableCell>
                                                <TableCell>
                                                    {formatDateTime(
                                                        rx.issued_at,
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {rx.consultation
                                                        ?.appointment?.doctor
                                                        ?.user?.name ?? '—'}
                                                </TableCell>
                                                <TableCell>
                                                    <ClinicStatusBadge
                                                        status={rx.status}
                                                    />
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        asChild
                                                    >
                                                        <a
                                                            href={prescriptionPdf.url(
                                                                rx.id,
                                                            )}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                        >
                                                            <Download className="mr-1.5 size-3.5" />
                                                            {t('Open PDF')}
                                                        </a>
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="billing" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('Bills & Invoices')}</CardTitle>
                            <CardDescription>
                                {t(
                                    'View your clinic invoices, balances and print receipts.',
                                )}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {portal.bills.length === 0 ? (
                                <EmptyState
                                    icon={Receipt}
                                    title={t('No bills yet')}
                                    description={t(
                                        'Your clinic invoices and payment receipts will appear here.',
                                    )}
                                />
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>
                                                {t('Bill No')}
                                            </TableHead>
                                            <TableHead>{t('Issued')}</TableHead>
                                            <TableHead className="text-right">
                                                {t('Total')}
                                            </TableHead>
                                            <TableHead className="text-right">
                                                {t('Paid')}
                                            </TableHead>
                                            <TableHead className="text-right">
                                                {t('Balance')}
                                            </TableHead>
                                            <TableHead>{t('Status')}</TableHead>
                                            <TableHead className="text-right">
                                                {t('Invoice')}
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {portal.bills.map((bill) => (
                                            <TableRow key={bill.id}>
                                                <TableCell className="font-mono font-medium">
                                                    {bill.bill_no}
                                                </TableCell>
                                                <TableCell>
                                                    {formatDate(bill.issued_at)}
                                                </TableCell>
                                                <TableCell className="text-right font-mono">
                                                    {formatCurrency(bill.total)}
                                                </TableCell>
                                                <TableCell className="text-right font-mono">
                                                    {formatCurrency(
                                                        bill.net_paid ??
                                                            bill.paid_amount,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right font-mono">
                                                    {formatCurrency(
                                                        bill.balance_due,
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <ClinicStatusBadge
                                                        status={bill.status}
                                                    />
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            setReceiptBill(bill)
                                                        }
                                                    >
                                                        <Printer className="mr-1.5 size-3.5" />
                                                        {t('Print')}
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>{t('Payment History')}</CardTitle>
                            <CardDescription>
                                {t('All recorded payments against your bills')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {allPayments.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    {t('No payments recorded yet.')}
                                </p>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>
                                                {t('Bill No')}
                                            </TableHead>
                                            <TableHead>
                                                {t('Paid At')}
                                            </TableHead>
                                            <TableHead>{t('Method')}</TableHead>
                                            <TableHead>
                                                {t('Reference')}
                                            </TableHead>
                                            <TableHead className="text-right">
                                                {t('Amount')}
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {allPayments.map((payment) => (
                                            <TableRow key={payment.id}>
                                                <TableCell className="font-mono font-medium">
                                                    {payment.bill_no}
                                                </TableCell>
                                                <TableCell>
                                                    {formatDateTime(
                                                        payment.paid_at,
                                                    )}
                                                </TableCell>
                                                <TableCell className="capitalize">
                                                    {payment.method.replaceAll(
                                                        '_',
                                                        ' ',
                                                    )}
                                                </TableCell>
                                                <TableCell className="font-mono text-xs">
                                                    {payment.reference ?? '—'}
                                                </TableCell>
                                                <TableCell className="text-right font-mono">
                                                    {formatCurrency(
                                                        payment.amount,
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="history" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <CalendarCheck className="size-4 text-primary" />
                                {t('Appointments & Consultations')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {portal.appointments.length === 0 ? (
                                <EmptyState
                                    icon={CalendarCheck}
                                    title={t('No appointments yet')}
                                    description={t(
                                        'Your clinic visits and consultations will appear here.',
                                    )}
                                />
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>{t('Date')}</TableHead>
                                            <TableHead>{t('Doctor')}</TableHead>
                                            <TableHead>
                                                {t('Department')}
                                            </TableHead>
                                            <TableHead>{t('Status')}</TableHead>
                                            <TableHead>{t('Queue')}</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {portal.appointments.map(
                                            (appointment) => (
                                                <TableRow key={appointment.id}>
                                                    <TableCell>
                                                        {formatDateTime(
                                                            appointment.requested_at,
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="font-medium">
                                                        {appointment.doctor
                                                            ?.user?.name ?? '—'}
                                                    </TableCell>
                                                    <TableCell>
                                                        {appointment.doctor
                                                            ?.department
                                                            ?.name ?? '—'}
                                                    </TableCell>
                                                    <TableCell>
                                                        <ClinicStatusBadge
                                                            status={
                                                                appointment.status
                                                            }
                                                        />
                                                    </TableCell>
                                                    <TableCell className="font-mono text-muted-foreground">
                                                        {appointment.queue_no
                                                            ? `#${appointment.queue_no}`
                                                            : '—'}
                                                    </TableCell>
                                                </TableRow>
                                            ),
                                        )}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <BedDouble className="size-4 text-primary" />
                                {t('Room Admissions')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {portal.roomBookings.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    {t('No room admissions recorded.')}
                                </p>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>
                                                {t('Room / Bed')}
                                            </TableHead>
                                            <TableHead>{t('Doctor')}</TableHead>
                                            <TableHead>
                                                {t('Admitted')}
                                            </TableHead>
                                            <TableHead>
                                                {t('Discharged')}
                                            </TableHead>
                                            <TableHead>{t('Status')}</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {portal.roomBookings.map((booking) => (
                                            <TableRow key={booking.id}>
                                                <TableCell className="font-medium">
                                                    {booking.room?.room_no ??
                                                        '—'}
                                                    {booking.bed
                                                        ? ` / ${booking.bed.bed_no}`
                                                        : ''}
                                                </TableCell>
                                                <TableCell>
                                                    {booking.doctor?.user
                                                        ?.name ?? '—'}
                                                </TableCell>
                                                <TableCell>
                                                    {formatDateTime(
                                                        booking.starts_at,
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {booking.ends_at
                                                        ? formatDateTime(
                                                              booking.ends_at,
                                                          )
                                                        : '—'}
                                                </TableCell>
                                                <TableCell>
                                                    <ClinicStatusBadge
                                                        status={booking.status}
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            <InvoiceReceiptDialog
                bill={receiptBill}
                open={receiptBill !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setReceiptBill(null);
                    }
                }}
            />
        </div>
    );
}
