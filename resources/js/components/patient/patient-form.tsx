import { router } from '@inertiajs/react';
import { ChevronDown, ChevronRight, Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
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
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { useZodForm } from '@/hooks/use-zod-form';
import { patientFormSchema } from '@/lib/schemas/patient';
import { store, update } from '@/routes/patients';
import type { BloodGroup, Patient, User } from '@/types';

type Option = {
    value: string;
    label: string;
};

type Props = {
    bloodGroups: Option[];
    users: User[];
    patient?: Patient;
    suggestedPatientNo?: string;
    potentialMatches?: Patient[];
    onCancel: () => void;
    onSuccess?: () => void;
};

export function PatientForm({
    bloodGroups,
    users,
    patient,
    suggestedPatientNo,
    potentialMatches = [],
    onCancel,
    onSuccess,
}: Props) {
    const { t } = useTranslation();
    const [showAdvanced, setShowAdvanced] = useState(
        Boolean(
            patient &&
            (patient.user_id ||
                patient.birth_date ||
                patient.address ||
                patient.health_notes),
        ),
    );

    const { form, errors, validate, setField } = useZodForm(
        {
            account_mode: (patient?.user_id ? 'link' : 'none') as
                | 'none'
                | 'link'
                | 'create',
            user_id: patient?.user_id ? String(patient.user_id) : '',
            login_email: '',
            login_password: '',
            patient_no: patient?.patient_no ?? suggestedPatientNo ?? '',
            name: patient?.name ?? '',
            phone: patient?.phone ?? '',
            birth_date: patient?.birth_date ?? '',
            reported_age:
                patient?.reported_age !== null &&
                patient?.reported_age !== undefined
                    ? String(patient.reported_age)
                    : '',
            address: patient?.address ?? '',
            blood_group: (patient?.blood_group ?? '') as '' | BloodGroup,
            health_notes: patient?.health_notes ?? '',
        },
        patientFormSchema,
        t,
    );

    const checkPotentialMatches = () => {
        if (!form.data.phone.trim() && !form.data.name.trim()) {
            return;
        }

        router.reload({
            data: {
                match_phone: form.data.phone.trim() || undefined,
                match_name: form.data.name.trim() || undefined,
                match_exclude_id: patient?.id,
            },
            only: ['potentialMatches'],
        });
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (!validate()) {
            return;
        }

        const options = { onSuccess: () => onSuccess?.() };

        if (patient) {
            form.patch(update.url(patient.id), options);
        } else {
            form.post(store.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="patient-name">{t('Name')}</Label>
                    <Input
                        id="patient-name"
                        value={form.data.name}
                        onChange={(event) =>
                            setField('name', event.target.value)
                        }
                        placeholder={t('Full name')}
                        aria-invalid={Boolean(errors.name)}
                        autoFocus
                        required
                    />
                    <InputError message={errors.name} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="patient-phone">{t('Phone')}</Label>
                    <div className="flex gap-2">
                        <Input
                            id="patient-phone"
                            value={form.data.phone}
                            onChange={(event) =>
                                setField('phone', event.target.value)
                            }
                            placeholder={t('Phone number')}
                            aria-invalid={Boolean(errors.phone)}
                            required
                        />
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={checkPotentialMatches}
                            title={t('Check possible matches')}
                            aria-label={t('Check possible matches')}
                        >
                            <Search className="size-4" />
                        </Button>
                    </div>
                    <InputError message={errors.phone} />
                </div>
            </div>

            {potentialMatches.length > 0 && (
                <Alert>
                    <AlertTitle>{t('Possible matching patients')}</AlertTitle>
                    <AlertDescription>
                        <p className="mb-2 text-xs text-muted-foreground">
                            {t(
                                'Existing records share a phone number or similar name. Verify before saving.',
                            )}
                        </p>
                        <ul className="space-y-1 text-xs">
                            {potentialMatches.map((match) => (
                                <li
                                    key={match.id}
                                    className="flex items-center justify-between gap-2"
                                >
                                    <span className="font-medium">
                                        {match.name} ({match.phone})
                                    </span>
                                    <Badge variant="outline">
                                        {match.patient_no}
                                    </Badge>
                                </li>
                            ))}
                        </ul>
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
                <div className="grid gap-2">
                    <Label htmlFor="patient-reported-age">
                        {t('Reported age')}
                    </Label>
                    <Input
                        id="patient-reported-age"
                        type="number"
                        min={0}
                        max={150}
                        value={form.data.reported_age}
                        onChange={(event) =>
                            setField('reported_age', event.target.value)
                        }
                        placeholder={t('Years')}
                        aria-invalid={Boolean(errors.reported_age)}
                    />
                    <InputError message={errors.reported_age} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="patient-blood-group">
                        {t('Blood group')}
                    </Label>
                    <Select
                        value={form.data.blood_group || 'none'}
                        onValueChange={(value) =>
                            setField(
                                'blood_group',
                                value === 'none' ? '' : (value as BloodGroup),
                            )
                        }
                    >
                        <SelectTrigger
                            id="patient-blood-group"
                            className="w-full"
                        >
                            <SelectValue
                                placeholder={t('Select blood group')}
                            />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">{t('Unknown')}</SelectItem>
                            {bloodGroups.map((group) => (
                                <SelectItem
                                    key={group.value}
                                    value={group.value}
                                >
                                    {group.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.blood_group} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="patient-no">{t('Patient number')}</Label>
                    <Input
                        id="patient-no"
                        value={form.data.patient_no}
                        onChange={(event) =>
                            setField('patient_no', event.target.value)
                        }
                        placeholder={t('Auto-generated if blank')}
                        className="font-mono"
                        aria-invalid={Boolean(errors.patient_no)}
                    />
                    <InputError message={errors.patient_no} />
                </div>
            </div>

            <Collapsible
                open={showAdvanced}
                onOpenChange={setShowAdvanced}
                className="rounded-lg border border-border/70 bg-muted/20 p-3"
            >
                <CollapsibleTrigger asChild>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="w-full justify-between px-1 font-medium"
                    >
                        <span>{t('Optional details & portal link')}</span>
                        {showAdvanced ? (
                            <ChevronDown className="size-4 text-muted-foreground" />
                        ) : (
                            <ChevronRight className="size-4 text-muted-foreground" />
                        )}
                    </Button>
                </CollapsibleTrigger>

                <CollapsibleContent className="mt-3 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="patient-birth-date">
                                {t('Birth date')}
                            </Label>
                            <Input
                                id="patient-birth-date"
                                type="date"
                                value={form.data.birth_date}
                                onChange={(event) =>
                                    setField('birth_date', event.target.value)
                                }
                                aria-invalid={Boolean(errors.birth_date)}
                            />
                            <InputError message={errors.birth_date} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="patient-account-mode">
                                {t('Patient portal login')}
                            </Label>
                            <Select
                                value={form.data.account_mode}
                                onValueChange={(value) => {
                                    const mode = value as
                                        | 'none'
                                        | 'link'
                                        | 'create';
                                    setField('account_mode', mode);
                                    if (mode === 'none') {
                                        setField('user_id', '');
                                    }
                                }}
                            >
                                <SelectTrigger
                                    id="patient-account-mode"
                                    className="w-full"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        {t('No login account')}
                                    </SelectItem>
                                    <SelectItem value="create">
                                        {t('Create new patient login')}
                                    </SelectItem>
                                    <SelectItem value="link">
                                        {t('Link existing user account')}
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {form.data.account_mode === 'link' ? (
                        <div className="grid gap-2">
                            <Label htmlFor="patient-user-id">
                                {t('Linked user account')}
                            </Label>
                            <Select
                                value={form.data.user_id || 'none'}
                                onValueChange={(value) =>
                                    setField(
                                        'user_id',
                                        value === 'none' ? '' : value,
                                    )
                                }
                            >
                                <SelectTrigger
                                    id="patient-user-id"
                                    className="w-full"
                                >
                                    <SelectValue
                                        placeholder={t('Select user account')}
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        {t('No linked account')}
                                    </SelectItem>
                                    {users.map((user) => (
                                        <SelectItem
                                            key={user.id}
                                            value={String(user.id)}
                                        >
                                            {user.name} ({user.email})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.user_id} />
                        </div>
                    ) : null}

                    {form.data.account_mode === 'create' ? (
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="patient-login-email">
                                    {t('Login email')}
                                </Label>
                                <Input
                                    id="patient-login-email"
                                    type="email"
                                    value={form.data.login_email}
                                    onChange={(event) =>
                                        setField(
                                            'login_email',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="patient@example.com"
                                    aria-invalid={Boolean(errors.login_email)}
                                />
                                <InputError message={errors.login_email} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="patient-login-password">
                                    {t('Login password')}
                                </Label>
                                <Input
                                    id="patient-login-password"
                                    type="password"
                                    value={form.data.login_password}
                                    onChange={(event) =>
                                        setField(
                                            'login_password',
                                            event.target.value,
                                        )
                                    }
                                    placeholder={t('Minimum 6 characters')}
                                    aria-invalid={Boolean(
                                        errors.login_password,
                                    )}
                                />
                                <InputError message={errors.login_password} />
                            </div>
                        </div>
                    ) : null}

                    <div className="grid gap-2">
                        <Label htmlFor="patient-address">{t('Address')}</Label>
                        <Textarea
                            id="patient-address"
                            rows={2}
                            value={form.data.address}
                            onChange={(event) =>
                                setField('address', event.target.value)
                            }
                            placeholder={t('Street, city, postal code')}
                            aria-invalid={Boolean(errors.address)}
                        />
                        <InputError message={errors.address} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="patient-health-notes">
                            {t('Health notes')}
                        </Label>
                        <Textarea
                            id="patient-health-notes"
                            rows={3}
                            value={form.data.health_notes}
                            onChange={(event) =>
                                setField('health_notes', event.target.value)
                            }
                            placeholder={t(
                                'Allergies, chronic conditions, notes',
                            )}
                            aria-invalid={Boolean(errors.health_notes)}
                        />
                        <InputError message={errors.health_notes} />
                    </div>
                </CollapsibleContent>
            </Collapsible>

            <div className="flex justify-end gap-3 pt-2">
                <Button
                    type="button"
                    variant="ghost"
                    onClick={onCancel}
                    disabled={form.processing}
                >
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner />}
                    {patient ? t('Save changes') : t('Create patient')}
                </Button>
            </div>
        </form>
    );
}
