import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    ShieldAlert,
    XCircle,
} from 'lucide-react';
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
import { Separator } from '@/components/ui/separator';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateTime } from '@/lib/format';
import { dashboard } from '@/routes';
import type { ClinicSetting, QrCode } from '@/types';

type Props = {
    status: 'valid' | 'revoked' | 'expired' | 'not_found';
    qrCode: QrCode | null;
    clinic: ClinicSetting;
};

export default function VerifyQrPage({ status, qrCode, clinic }: Props) {
    const { t } = useTranslation();

    const meta = {
        valid: {
            icon: CheckCircle2,
            color: 'text-emerald-600 dark:text-emerald-400',
            bg: 'bg-emerald-500/10',
            title: t('Verified authentic'),
            description: t('This QR token is active and verified by :clinic.', {
                clinic: clinic.clinic_name,
            }),
        },
        revoked: {
            icon: ShieldAlert,
            color: 'text-destructive',
            bg: 'bg-destructive/10',
            title: t('QR code revoked'),
            description: t(
                'This verification token has been revoked and is no longer valid.',
            ),
        },
        expired: {
            icon: AlertTriangle,
            color: 'text-amber-600 dark:text-amber-400',
            bg: 'bg-amber-500/10',
            title: t('QR code expired'),
            description: t(
                'This verification token has passed its expiry date.',
            ),
        },
        not_found: {
            icon: XCircle,
            color: 'text-destructive',
            bg: 'bg-destructive/10',
            title: t('Invalid QR code'),
            description: t(
                'No matching record was found for this verification token.',
            ),
        },
    }[status];

    const StatusIcon = meta.icon;
    const rx = qrCode?.prescription ?? null;
    const patient =
        qrCode?.patient ?? rx?.consultation?.appointment?.patient ?? null;
    const doctor = rx?.consultation?.appointment?.doctor ?? null;

    return (
        <>
            <Head title={meta.title} />

            <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
                <Card className="w-full max-w-xl">
                    <CardHeader className="items-center text-center">
                        <div
                            className={`mb-2 flex size-14 items-center justify-center rounded-full ${meta.bg}`}
                        >
                            <StatusIcon className={`size-7 ${meta.color}`} />
                        </div>
                        <CardTitle>{meta.title}</CardTitle>
                        <CardDescription>{meta.description}</CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-4">
                        {qrCode && (
                            <>
                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 text-sm">
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            {t('Token state')}
                                        </p>
                                        <ClinicStatusBadge
                                            status={qrCode.state}
                                            label={qrCode.state_label}
                                        />
                                    </div>
                                    {qrCode.expires_at && (
                                        <div className="text-right">
                                            <p className="text-xs text-muted-foreground">
                                                {t('Expires at')}
                                            </p>
                                            <p className="font-medium">
                                                {formatDateTime(
                                                    qrCode.expires_at,
                                                )}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {patient && (
                                    <div className="rounded-md border p-3 text-sm">
                                        <p className="text-xs text-muted-foreground">
                                            {t('Patient')}
                                        </p>
                                        <p className="font-medium">
                                            {patient.name} ({patient.patient_no}
                                            )
                                        </p>
                                    </div>
                                )}

                                {rx && (
                                    <div className="space-y-3 rounded-md border p-3 text-sm">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div>
                                                <p className="text-xs text-muted-foreground">
                                                    {t('Prescription')}
                                                </p>
                                                <p className="font-semibold">
                                                    {rx.prescription_no}
                                                </p>
                                            </div>
                                            <Badge variant="outline">
                                                {formatDateTime(rx.issued_at)}
                                            </Badge>
                                        </div>

                                        {doctor && (
                                            <p className="text-xs text-muted-foreground">
                                                {t('Prescribed by')}:{' '}
                                                {doctor.user?.name ?? ''}{' '}
                                                {doctor.department?.name
                                                    ? `(${doctor.department.name})`
                                                    : ''}
                                            </p>
                                        )}

                                        {(rx.items ?? []).length > 0 && (
                                            <>
                                                <Separator />
                                                <div className="space-y-1.5">
                                                    {(rx.items ?? []).map(
                                                        (item) => (
                                                            <div
                                                                key={item.id}
                                                                className="flex justify-between gap-2 text-xs"
                                                            >
                                                                <span className="font-medium">
                                                                    {
                                                                        item.medicine_name
                                                                    }
                                                                </span>
                                                                <span className="text-muted-foreground">
                                                                    {item.dose}{' '}
                                                                    ·{' '}
                                                                    {
                                                                        item.frequency
                                                                    }{' '}
                                                                    ·{' '}
                                                                    {
                                                                        item.duration
                                                                    }
                                                                </span>
                                                            </div>
                                                        ),
                                                    )}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                )}
                            </>
                        )}

                        <div className="border-t pt-3 text-center text-xs text-muted-foreground">
                            <p className="font-medium text-foreground">
                                {clinic.clinic_name}
                            </p>
                            {clinic.address && <p>{clinic.address}</p>}
                            {clinic.phone && (
                                <p>
                                    {clinic.phone}
                                    {clinic.ambulance_phone
                                        ? ` · ${t('Emergency')}: ${clinic.ambulance_phone}`
                                        : ''}
                                </p>
                            )}
                            <div className="mt-3">
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={dashboard()}>
                                        {t('Go to dashboard')}
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
