import { Head, Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    BedDouble,
    CalendarCheck,
    CalendarPlus,
    CreditCard,
    HeartPulse,
    Receipt,
    Stethoscope,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { EmptyState } from '@/components/app/empty-state';
import { PageHeader } from '@/components/app/page-header';
import { StatCard } from '@/components/app/stat-card';
import { BarChart } from '@/components/charts/bar-chart';
import { ChartCard } from '@/components/charts/chart-card';
import { DonutChart } from '@/components/charts/donut-chart';
import { ClinicStatusBadge } from '@/components/clinic/status-badge';
import {
    PatientPortalDashboard,
    type PatientPortalData,
} from '@/components/patient/patient-portal-dashboard';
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
import { useCan } from '@/hooks/use-can';
import { useTranslation } from '@/hooks/use-translation';
import {
    formatCurrency,
    formatDate,
    formatDateTime,
    formatNumber,
} from '@/lib/format';
import { dashboard } from '@/routes';
import { index as appointmentsIndex } from '@/routes/appointments';
import { index as billsIndex } from '@/routes/bills';
import { index as followUpsIndex } from '@/routes/follow-ups';
import { index as patientsIndex } from '@/routes/patients';
import { index as paymentsIndex } from '@/routes/payments';
import { index as roomBookingsIndex } from '@/routes/room-bookings';
import type {
    Appointment,
    Bill,
    DashboardBillingSummary,
    DashboardCharts,
    DashboardRoomSummary,
    DashboardStat,
    FollowUp,
    RoomBooking,
} from '@/types';

type Props = {
    stats: DashboardStat[];
    charts: DashboardCharts;
    roomSummary: DashboardRoomSummary | null;
    billingSummary: DashboardBillingSummary | null;
    recentAppointments: Appointment[];
    upcomingFollowUps: FollowUp[];
    activeBookings: RoomBooking[];
    recentBills: Bill[];
    patientPortal?: PatientPortalData | null;
};

const statIcons: Record<string, LucideIcon> = {
    patients: HeartPulse,
    appointments: CalendarCheck,
    doctors: Stethoscope,
    rooms: BedDouble,
    revenue: CreditCard,
    follow_ups: CalendarPlus,
    users: Users,
};

function formatStatValue(stat: DashboardStat): string {
    if (stat.format === 'currency') {
        return formatCurrency(Number(stat.value));
    }
    if (stat.format === 'number') {
        return formatNumber(Number(stat.value));
    }

    return stat.value;
}

export default function Dashboard({
    stats,
    charts,
    roomSummary,
    billingSummary,
    recentAppointments,
    upcomingFollowUps,
    activeBookings,
    recentBills,
    patientPortal,
}: Props) {
    const { t } = useTranslation();
    const can = useCan();

    if (patientPortal) {
        return (
            <>
                <Head title={t('My Health Portal')} />
                <PatientPortalDashboard portal={patientPortal} />
            </>
        );
    }

    const visitSeries = [
        { key: 'appointments', label: t('Appointments') },
        { key: 'consultations', label: t('Consultations') },
    ];

    const statusData = charts.appointmentStatuses.map((item) => ({
        status: t(item.label),
        count: item.count,
    }));

    const paymentMethodData = charts.paymentMethods.map((item) => ({
        method: t(item.label),
        amount: item.amount,
    }));

    return (
        <>
            <Head title={t('Dashboard')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Dashboard')}
                    description={t(
                        'Clinic operations, patient flow and billing overview.',
                    )}
                    actions={
                        <div className="flex flex-wrap items-center gap-2">
                            {can('patient.view.all') && (
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={patientsIndex()}>
                                        {t('Patients')}
                                    </Link>
                                </Button>
                            )}
                            {can('appointment.view.all') && (
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={appointmentsIndex()}>
                                        {t('Appointments')}
                                    </Link>
                                </Button>
                            )}
                            {can('bill.view.all') && (
                                <Button size="sm" asChild>
                                    <Link href={billsIndex()}>
                                        {t('Bills & Invoices')}
                                    </Link>
                                </Button>
                            )}
                        </div>
                    }
                />

                {stats.length > 0 && (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {stats.map((stat) => (
                            <StatCard
                                key={stat.key}
                                label={stat.label}
                                value={formatStatValue(stat)}
                                description={stat.description ?? undefined}
                                icon={statIcons[stat.key]}
                            />
                        ))}
                    </div>
                )}

                {(can('appointment.view.all') ||
                    can('consultation.view.all')) && (
                    <div className="grid gap-4 lg:grid-cols-3">
                        <ChartCard
                            title={t('Visit & consultation activity')}
                            description={t('Last 7 days')}
                            className="lg:col-span-2"
                        >
                            <BarChart
                                data={charts.dailyActivity}
                                series={visitSeries}
                                xKey="date"
                                className="aspect-auto h-72 w-full"
                                xTickFormatter={(value) => formatDate(value)}
                                yTickFormatter={(value) =>
                                    formatNumber(Number(value))
                                }
                                valueFormatter={(value) => formatNumber(value)}
                            />
                        </ChartCard>

                        <ChartCard
                            title={t('Appointment statuses')}
                            description={t('Current breakdown')}
                        >
                            <DonutChart
                                data={statusData}
                                nameKey="status"
                                valueKey="count"
                                className="aspect-auto h-72 w-full"
                                valueFormatter={(value) => formatNumber(value)}
                            />
                        </ChartCard>
                    </div>
                )}

                {can('appointment.view.all') && (
                    <div className="grid gap-4 lg:grid-cols-3">
                        <Card className="lg:col-span-2">
                            <CardHeader className="flex flex-row items-start justify-between gap-4">
                                <div className="space-y-1">
                                    <CardTitle>
                                        {t('Appointment queue')}
                                    </CardTitle>
                                    <CardDescription>
                                        {t(
                                            'Active patient check-ins and scheduled visits.',
                                        )}
                                    </CardDescription>
                                </div>
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href={appointmentsIndex()}>
                                        {t('View all')}
                                        <ArrowUpRight className="ml-1 size-4" />
                                    </Link>
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {recentAppointments.length === 0 ? (
                                    <EmptyState
                                        icon={CalendarCheck}
                                        title={t('No appointments found')}
                                        description={t(
                                            'Schedule a patient appointment to begin check-ins and consultations.',
                                        )}
                                    />
                                ) : (
                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>
                                                        {t('Queue #')}
                                                    </TableHead>
                                                    <TableHead>
                                                        {t('Patient')}
                                                    </TableHead>
                                                    <TableHead>
                                                        {t('Doctor')}
                                                    </TableHead>
                                                    <TableHead>
                                                        {t('Requested at')}
                                                    </TableHead>
                                                    <TableHead>
                                                        {t('Status')}
                                                    </TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {recentAppointments.map(
                                                    (appointment) => (
                                                        <TableRow
                                                            key={appointment.id}
                                                        >
                                                            <TableCell>
                                                                {appointment.queue_no !==
                                                                null ? (
                                                                    <Badge variant="outline">
                                                                        #
                                                                        {
                                                                            appointment.queue_no
                                                                        }
                                                                    </Badge>
                                                                ) : (
                                                                    <span className="text-muted-foreground">
                                                                        —
                                                                    </span>
                                                                )}
                                                            </TableCell>
                                                            <TableCell className="font-medium">
                                                                <div>
                                                                    {appointment
                                                                        .patient
                                                                        ?.name ??
                                                                        '—'}
                                                                </div>
                                                                {appointment
                                                                    .patient
                                                                    ?.patient_no && (
                                                                    <div className="text-xs text-muted-foreground">
                                                                        {
                                                                            appointment
                                                                                .patient
                                                                                .patient_no
                                                                        }
                                                                    </div>
                                                                )}
                                                            </TableCell>
                                                            <TableCell>
                                                                <div>
                                                                    {appointment
                                                                        .doctor
                                                                        ?.user
                                                                        ?.name ??
                                                                        '—'}
                                                                </div>
                                                                {appointment
                                                                    .doctor
                                                                    ?.department
                                                                    ?.name && (
                                                                    <div className="text-xs text-muted-foreground">
                                                                        {
                                                                            appointment
                                                                                .doctor
                                                                                .department
                                                                                .name
                                                                        }
                                                                    </div>
                                                                )}
                                                            </TableCell>
                                                            <TableCell className="text-sm text-muted-foreground">
                                                                {formatDateTime(
                                                                    appointment
                                                                        .slot
                                                                        ?.starts_at ??
                                                                        appointment.requested_at,
                                                                )}
                                                            </TableCell>
                                                            <TableCell>
                                                                <ClinicStatusBadge
                                                                    status={
                                                                        appointment.status
                                                                    }
                                                                    label={
                                                                        appointment.status_label
                                                                    }
                                                                />
                                                            </TableCell>
                                                        </TableRow>
                                                    ),
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {(can('bill.view.all') || can('payment.view.all')) && (
                            <ChartCard
                                title={t('Payments by method')}
                                description={t('Collected receipts')}
                            >
                                <DonutChart
                                    data={paymentMethodData}
                                    nameKey="method"
                                    valueKey="amount"
                                    className="aspect-auto h-72 w-full"
                                    valueFormatter={(value) =>
                                        formatCurrency(value)
                                    }
                                />
                            </ChartCard>
                        )}
                    </div>
                )}

                <div className="grid gap-4 lg:grid-cols-3">
                    {(can('consultation.view.all') ||
                        can('follow-up.view.all')) && (
                        <Card>
                            <CardHeader className="flex flex-row items-start justify-between gap-4">
                                <div className="space-y-1">
                                    <CardTitle>
                                        {t('Upcoming follow-ups')}
                                    </CardTitle>
                                    <CardDescription>
                                        {t('Scheduled post-visit checks')}
                                    </CardDescription>
                                </div>
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href={followUpsIndex()}>
                                        {t('View all')}
                                    </Link>
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {upcomingFollowUps.length === 0 ? (
                                    <EmptyState
                                        icon={CalendarPlus}
                                        title={t('No follow-ups found')}
                                        description={t(
                                            'Schedule a follow-up from any completed consultation.',
                                        )}
                                    />
                                ) : (
                                    <div className="space-y-3">
                                        {upcomingFollowUps.map((followUp) => (
                                            <div
                                                key={followUp.id}
                                                className="flex items-start justify-between gap-3 rounded-lg border border-sidebar-border p-3"
                                            >
                                                <div className="min-w-0 space-y-1">
                                                    <p className="truncate text-sm font-medium">
                                                        {followUp.consultation
                                                            ?.appointment
                                                            ?.patient?.name ??
                                                            t('Patient')}
                                                    </p>
                                                    <p className="truncate text-xs text-muted-foreground">
                                                        {followUp.consultation
                                                            ?.appointment
                                                            ?.doctor?.user
                                                            ?.name ??
                                                            t('Doctor')}
                                                        {' · '}
                                                        {formatDate(
                                                            followUp.visit_date,
                                                        )}
                                                    </p>
                                                </div>
                                                <ClinicStatusBadge
                                                    status={followUp.status}
                                                    label={
                                                        followUp.status_label
                                                    }
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    {(can('room.view') || can('room-booking.view.all')) && (
                        <Card>
                            <CardHeader className="flex flex-row items-start justify-between gap-4">
                                <div className="space-y-1">
                                    <CardTitle>{t('Room Bookings')}</CardTitle>
                                    <CardDescription>
                                        {roomSummary
                                            ? t(
                                                  ':occupied / :total beds occupied',
                                                  {
                                                      occupied: String(
                                                          roomSummary.occupied_beds,
                                                      ),
                                                      total: String(
                                                          roomSummary.total_beds,
                                                      ),
                                                  },
                                              )
                                            : t('Active admissions')}
                                    </CardDescription>
                                </div>
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href={roomBookingsIndex()}>
                                        {t('View all')}
                                    </Link>
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {activeBookings.length === 0 ? (
                                    <EmptyState
                                        icon={BedDouble}
                                        title={t('No room bookings found')}
                                        description={t(
                                            'Reserve a room or bed for an admitted patient.',
                                        )}
                                    />
                                ) : (
                                    <div className="space-y-3">
                                        {activeBookings.map((booking) => (
                                            <div
                                                key={booking.id}
                                                className="flex items-start justify-between gap-3 rounded-lg border border-sidebar-border p-3"
                                            >
                                                <div className="min-w-0 space-y-1">
                                                    <p className="truncate text-sm font-medium">
                                                        {booking.patient
                                                            ?.name ?? '—'}
                                                    </p>
                                                    <p className="truncate text-xs text-muted-foreground">
                                                        {booking.room
                                                            ?.room_no ?? '—'}
                                                        {booking.bed
                                                            ? ` / ${booking.bed.bed_no}`
                                                            : ''}
                                                        {' · '}
                                                        {formatDate(
                                                            booking.starts_at,
                                                        )}
                                                    </p>
                                                </div>
                                                <ClinicStatusBadge
                                                    status={booking.status}
                                                    label={booking.status_label}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    {(can('bill.view.all') || can('payment.view.all')) && (
                        <Card>
                            <CardHeader className="flex flex-row items-start justify-between gap-4">
                                <div className="space-y-1">
                                    <CardTitle>{t('Recent bills')}</CardTitle>
                                    <CardDescription>
                                        {billingSummary
                                            ? t(':amount outstanding', {
                                                  amount: formatCurrency(
                                                      billingSummary.outstanding,
                                                  ),
                                              })
                                            : t('Latest patient invoices')}
                                    </CardDescription>
                                </div>
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href={paymentsIndex()}>
                                        {t('Payments')}
                                    </Link>
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {recentBills.length === 0 ? (
                                    <EmptyState
                                        icon={Receipt}
                                        title={t('No bills found')}
                                        description={t(
                                            'Create a bill with services, appointments or room bookings.',
                                        )}
                                    />
                                ) : (
                                    <div className="space-y-3">
                                        {recentBills.map((bill) => (
                                            <div
                                                key={bill.id}
                                                className="flex items-start justify-between gap-3 rounded-lg border border-sidebar-border p-3"
                                            >
                                                <div className="min-w-0 space-y-1">
                                                    <p className="truncate text-sm font-medium">
                                                        {bill.bill_no}
                                                        {' · '}
                                                        {bill.patient?.name ??
                                                            '—'}
                                                    </p>
                                                    <p className="truncate text-xs text-muted-foreground">
                                                        {t('Total')}:{' '}
                                                        {formatCurrency(
                                                            bill.total,
                                                        )}
                                                        {' · '}
                                                        {t('Balance due')}:{' '}
                                                        {formatCurrency(
                                                            bill.balance_due,
                                                        )}
                                                    </p>
                                                </div>
                                                <ClinicStatusBadge
                                                    status={bill.status}
                                                    label={bill.status_label}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
