import { Head } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useCan } from '@/hooks/use-can';
import { useTranslation } from '@/hooks/use-translation';
import { useZodForm } from '@/hooks/use-zod-form';
import { clinicSettingFormSchema } from '@/lib/schemas/clinic';
import { update } from '@/routes/admin/settings/clinic';
import type { ClinicSetting } from '@/types';

type Props = {
    clinicSetting: ClinicSetting;
};

export default function ClinicSettings({ clinicSetting }: Props) {
    const can = useCan();
    const { t } = useTranslation();
    const canUpdate = can('clinic-setting.update');

    const { form, errors, validate, setField } = useZodForm(
        {
            clinic_name: clinicSetting.clinic_name ?? '',
            address: clinicSetting.address ?? '',
            phone: clinicSetting.phone ?? '',
            ambulance_phone: clinicSetting.ambulance_phone ?? '',
            latitude: clinicSetting.latitude ?? '',
            longitude: clinicSetting.longitude ?? '',
            prescription_header: clinicSetting.prescription_header ?? '',
            receipt_header: clinicSetting.receipt_header ?? '',
            visit_reminder_minutes: String(
                clinicSetting.visit_reminder_minutes ?? 120,
            ),
            followup_reminder_minutes: String(
                clinicSetting.followup_reminder_minutes ?? 1440,
            ),
        },
        clinicSettingFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!canUpdate || !validate()) {
            return;
        }
        form.patch(update.url(), { preserveScroll: true });
    };

    return (
        <>
            <Head title={t('Clinic profile')} />

            <Card>
                <CardHeader>
                    <CardTitle>{t('Clinic profile & PDF headers')}</CardTitle>
                    <CardDescription>
                        {t(
                            'Configure clinic contact details, printed prescription/receipt headers and SMS reminder lead times.',
                        )}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} noValidate className="space-y-6">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="clinic-name">
                                    {t('Clinic name')}
                                </Label>
                                <Input
                                    id="clinic-name"
                                    value={form.data.clinic_name}
                                    onChange={(event) =>
                                        setField(
                                            'clinic_name',
                                            event.target.value,
                                        )
                                    }
                                    disabled={!canUpdate}
                                />
                                <InputError message={errors.clinic_name} />
                            </div>

                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="clinic-address">
                                    {t('Address')}
                                </Label>
                                <Textarea
                                    id="clinic-address"
                                    value={form.data.address}
                                    onChange={(event) =>
                                        setField('address', event.target.value)
                                    }
                                    rows={2}
                                    disabled={!canUpdate}
                                />
                                <InputError message={errors.address} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="clinic-phone">
                                    {t('Main phone')}
                                </Label>
                                <Input
                                    id="clinic-phone"
                                    value={form.data.phone}
                                    onChange={(event) =>
                                        setField('phone', event.target.value)
                                    }
                                    disabled={!canUpdate}
                                />
                                <InputError message={errors.phone} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="clinic-ambulance">
                                    {t('Ambulance / Emergency phone')}
                                </Label>
                                <Input
                                    id="clinic-ambulance"
                                    value={form.data.ambulance_phone}
                                    onChange={(event) =>
                                        setField(
                                            'ambulance_phone',
                                            event.target.value,
                                        )
                                    }
                                    disabled={!canUpdate}
                                />
                                <InputError message={errors.ambulance_phone} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="clinic-lat">
                                    {t('Latitude (optional)')}
                                </Label>
                                <Input
                                    id="clinic-lat"
                                    value={form.data.latitude}
                                    onChange={(event) =>
                                        setField('latitude', event.target.value)
                                    }
                                    placeholder="23.7464660"
                                    disabled={!canUpdate}
                                />
                                <InputError message={errors.latitude} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="clinic-lng">
                                    {t('Longitude (optional)')}
                                </Label>
                                <Input
                                    id="clinic-lng"
                                    value={form.data.longitude}
                                    onChange={(event) =>
                                        setField(
                                            'longitude',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="90.3760150"
                                    disabled={!canUpdate}
                                />
                                <InputError message={errors.longitude} />
                            </div>
                        </div>

                        <div className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="clinic-rx-header">
                                    {t('Prescription header note')}
                                </Label>
                                <Textarea
                                    id="clinic-rx-header"
                                    value={form.data.prescription_header}
                                    onChange={(event) =>
                                        setField(
                                            'prescription_header',
                                            event.target.value,
                                        )
                                    }
                                    rows={2}
                                    disabled={!canUpdate}
                                />
                                <InputError
                                    message={errors.prescription_header}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="clinic-receipt-header">
                                    {t('Receipt header note')}
                                </Label>
                                <Textarea
                                    id="clinic-receipt-header"
                                    value={form.data.receipt_header}
                                    onChange={(event) =>
                                        setField(
                                            'receipt_header',
                                            event.target.value,
                                        )
                                    }
                                    rows={2}
                                    disabled={!canUpdate}
                                />
                                <InputError message={errors.receipt_header} />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="clinic-visit-mins">
                                    {t('Visit reminder lead time (minutes)')}
                                </Label>
                                <Input
                                    id="clinic-visit-mins"
                                    type="number"
                                    min={0}
                                    value={form.data.visit_reminder_minutes}
                                    onChange={(event) =>
                                        setField(
                                            'visit_reminder_minutes',
                                            event.target.value,
                                        )
                                    }
                                    disabled={!canUpdate}
                                />
                                <InputError
                                    message={errors.visit_reminder_minutes}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="clinic-fu-mins">
                                    {t(
                                        'Follow-up reminder lead time (minutes)',
                                    )}
                                </Label>
                                <Input
                                    id="clinic-fu-mins"
                                    type="number"
                                    min={0}
                                    value={form.data.followup_reminder_minutes}
                                    onChange={(event) =>
                                        setField(
                                            'followup_reminder_minutes',
                                            event.target.value,
                                        )
                                    }
                                    disabled={!canUpdate}
                                />
                                <InputError
                                    message={errors.followup_reminder_minutes}
                                />
                            </div>
                        </div>

                        {canUpdate && (
                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                >
                                    {form.processing && (
                                        <Spinner className="mr-2" />
                                    )}
                                    {t('Save clinic settings')}
                                </Button>
                            </div>
                        )}
                    </form>
                </CardContent>
            </Card>
        </>
    );
}
