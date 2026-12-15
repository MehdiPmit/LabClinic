import { Check, Copy, ExternalLink, QrCode as QrIcon } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import InputError from '@/components/input-error';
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
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import { useZodForm } from '@/hooks/use-zod-form';
import { formatDateTime } from '@/lib/format';
import { qrCodeFormSchema } from '@/lib/schemas/qr-code';
import { store } from '@/routes/qr-codes';
import type { IssuedQrPayload, Patient, Prescription } from '@/types';

export function IssueQrDialog({
    open,
    onOpenChange,
    patients,
    prescriptions,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    patients: Patient[];
    prescriptions: Prescription[];
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t('Issue QR code')}</DialogTitle>
                    <DialogDescription>
                        {t(
                            'Generate a verifiable QR token for a patient card or prescription.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <IssueQrFormContent
                        patients={patients}
                        prescriptions={prescriptions}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function IssueQrFormContent({
    patients,
    prescriptions,
    onClose,
}: {
    patients: Patient[];
    prescriptions: Prescription[];
    onClose: () => void;
}) {
    const { t } = useTranslation();

    const { form, errors, validate, setField } = useZodForm(
        {
            patient_id: '',
            prescription_id: '',
            expires_at: '',
        },
        qrCodeFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        form.post(store.url(), { onSuccess: onClose });
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="qr-patient">{t('Patient')}</Label>
                <Select
                    value={form.data.patient_id || 'none'}
                    onValueChange={(value) =>
                        setField('patient_id', value === 'none' ? '' : value)
                    }
                >
                    <SelectTrigger id="qr-patient">
                        <SelectValue placeholder={t('Select patient')} />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="none">{t('None')}</SelectItem>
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
                <Label htmlFor="qr-rx">{t('Prescription (optional)')}</Label>
                <Select
                    value={form.data.prescription_id || 'none'}
                    onValueChange={(value) =>
                        setField(
                            'prescription_id',
                            value === 'none' ? '' : value,
                        )
                    }
                >
                    <SelectTrigger id="qr-rx">
                        <SelectValue placeholder={t('Select prescription')} />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="none">{t('None')}</SelectItem>
                        {prescriptions.map((rx) => (
                            <SelectItem key={rx.id} value={String(rx.id)}>
                                {rx.prescription_no}
                                {rx.consultation?.appointment?.patient?.name
                                    ? ` · ${rx.consultation.appointment.patient.name}`
                                    : ''}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.prescription_id} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="qr-expires">{t('Expires at (optional)')}</Label>
                <Input
                    id="qr-expires"
                    type="datetime-local"
                    value={form.data.expires_at}
                    onChange={(event) =>
                        setField('expires_at', event.target.value)
                    }
                />
                <InputError message={errors.expires_at} />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {t('Issue QR code')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function IssuedQrRevealDialog({
    issued,
    onClose,
}: {
    issued: IssuedQrPayload | null;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const [copied, setCopied] = useState(false);

    const copyUrl = async () => {
        if (!issued) {
            return;
        }
        await navigator.clipboard.writeText(issued.verification_url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    return (
        <Dialog
            open={issued !== null}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <DialogContent className="sm:max-w-md">
                {issued && (
                    <>
                        <DialogHeader className="items-center text-center">
                            <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-primary/10">
                                <QrIcon className="size-5 text-primary" />
                            </div>
                            <DialogTitle>{t('QR code issued')}</DialogTitle>
                            <DialogDescription>
                                {issued.prescription_no
                                    ? `${issued.prescription_no} · ${issued.patient_name ?? ''}`
                                    : (issued.patient_name ??
                                      t(
                                          'Save or print this QR code now — the raw token is shown once.',
                                      ))}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="flex flex-col items-center gap-4 py-2">
                            <div className="rounded-lg border bg-white p-3">
                                <img
                                    src={issued.svg_data_uri}
                                    alt={t('Verification QR code')}
                                    className="size-48"
                                />
                            </div>

                            {issued.expires_at && (
                                <p className="text-xs text-muted-foreground">
                                    {t('Valid until')}:{' '}
                                    {formatDateTime(issued.expires_at)}
                                </p>
                            )}

                            <div className="flex w-full gap-2">
                                <Input
                                    readOnly
                                    value={issued.verification_url}
                                    className="font-mono text-xs"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    onClick={() => void copyUrl()}
                                    aria-label={t('Copy verification link')}
                                >
                                    {copied ? (
                                        <Check className="size-4 text-emerald-600" />
                                    ) : (
                                        <Copy className="size-4" />
                                    )}
                                </Button>
                            </div>
                        </div>

                        <DialogFooter className="sm:justify-between">
                            <Button variant="outline" asChild>
                                <a
                                    href={issued.verification_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <ExternalLink className="mr-1.5 size-4" />
                                    {t('Open verification page')}
                                </a>
                            </Button>
                            <Button onClick={onClose}>{t('Done')}</Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
