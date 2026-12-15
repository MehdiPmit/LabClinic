import { Link } from '@inertiajs/react';
import {
    CalendarDays,
    CalendarPlus,
    Pencil,
    Phone,
    Receipt,
    UserCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { useCan } from '@/hooks/use-can';
import { useTranslation } from '@/hooks/use-translation';
import { formatCurrency, formatDate } from '@/lib/format';
import { index as appointmentsIndex } from '@/routes/appointments';
import { index as billsIndex } from '@/routes/bills';
import type { Patient } from '@/types';

type Props = {
    patient: Patient | null;
    onOpenChange: (open: boolean) => void;
    onEdit?: (patient: Patient) => void;
};

function DetailRow({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex items-start justify-between gap-4">
            <span className="text-sm text-muted-foreground">{label}</span>
            <div className="flex min-w-0 flex-wrap items-center justify-end gap-1 text-right text-sm font-medium">
                {children}
            </div>
        </div>
    );
}

export function PatientDetailsSheet({ patient, onOpenChange, onEdit }: Props) {
    const can = useCan();
    const { t } = useTranslation();

    return (
        <Sheet open={patient !== null} onOpenChange={onOpenChange}>
            <SheetContent className="flex flex-col gap-0 overflow-y-auto sm:max-w-md">
                {patient && (
                    <>
                        <SheetHeader>
                            <SheetTitle className="truncate">
                                {patient.name}
                            </SheetTitle>
                            <SheetDescription className="truncate font-mono">
                                {patient.patient_no}
                            </SheetDescription>
                        </SheetHeader>

                        <div className="flex-1 space-y-6 px-4 pb-6">
                            <div className="flex flex-wrap gap-2">
                                {patient.blood_group && (
                                    <Badge variant="secondary">
                                        {patient.blood_group}
                                    </Badge>
                                )}
                                {typeof patient.appointments_count ===
                                    'number' && (
                                    <Badge variant="outline">
                                        {patient.appointments_count}{' '}
                                        {t('Visits')}
                                    </Badge>
                                )}
                                {typeof patient.bills_count === 'number' && (
                                    <Badge variant="outline">
                                        {patient.bills_count} {t('Bills')}
                                    </Badge>
                                )}
                                {typeof patient.total_paid === 'number' && (
                                    <Badge variant="secondary">
                                        {t('Paid')}:{' '}
                                        {formatCurrency(patient.total_paid)}
                                    </Badge>
                                )}
                                {patient.user && (
                                    <Badge variant="outline">
                                        <UserCheck className="mr-1 size-3" />
                                        {patient.user.email}
                                    </Badge>
                                )}
                            </div>

                            <div className="space-y-3">
                                <DetailRow label={t('Phone')}>
                                    <Phone className="size-3.5 text-muted-foreground" />
                                    {patient.phone}
                                </DetailRow>
                                <DetailRow label={t('Birth date')}>
                                    {patient.birth_date
                                        ? formatDate(patient.birth_date)
                                        : '—'}
                                </DetailRow>
                                <DetailRow label={t('Reported age')}>
                                    {patient.reported_age !== null
                                        ? `${patient.reported_age} ${t('yrs')}`
                                        : '—'}
                                </DetailRow>
                                <DetailRow label={t('Address')}>
                                    <span className="max-w-60 break-words">
                                        {patient.address ?? '—'}
                                    </span>
                                </DetailRow>
                            </div>

                            {patient.health_notes && (
                                <>
                                    <Separator />
                                    <div className="space-y-2">
                                        <p className="text-sm font-medium">
                                            {t('Health notes')}
                                        </p>
                                        <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                                            {patient.health_notes}
                                        </p>
                                    </div>
                                </>
                            )}

                            <Separator />

                            <div className="space-y-3">
                                <p className="text-sm font-medium">
                                    {t('Timeline')}
                                </p>
                                <DetailRow label={t('Created')}>
                                    <CalendarDays className="size-4 text-muted-foreground" />
                                    {formatDate(patient.created_at)}
                                </DetailRow>
                                <DetailRow label={t('Last updated')}>
                                    <CalendarDays className="size-4 text-muted-foreground" />
                                    {formatDate(patient.updated_at)}
                                </DetailRow>
                            </div>
                        </div>

                        <SheetFooter className="flex-row flex-wrap gap-2">
                            {can('appointment.create') && (
                                <Button variant="outline" asChild>
                                    <Link
                                        href={appointmentsIndex({
                                            query: { patient_id: patient.id },
                                        })}
                                    >
                                        <CalendarPlus />
                                        {t('Book serial')}
                                    </Link>
                                </Button>
                            )}
                            {can('bill.create') && (
                                <Button variant="outline" asChild>
                                    <Link
                                        href={billsIndex({
                                            query: { patient_id: patient.id },
                                        })}
                                    >
                                        <Receipt />
                                        {t('Create bill')}
                                    </Link>
                                </Button>
                            )}
                            {onEdit && can('patient.update') && (
                                <Button onClick={() => onEdit(patient)}>
                                    <Pencil />
                                    {t('Edit patient')}
                                </Button>
                            )}
                        </SheetFooter>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
