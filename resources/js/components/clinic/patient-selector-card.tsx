import {
    AlertCircle,
    Check,
    Phone,
    Search,
    UserCheck,
    UserPlus,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import InputError from '@/components/input-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Patient, PendingFollowUpSummary } from '@/types';

export type PatientSelectionMode = 'existing' | 'new';

export type DeskPatientState = {
    mode: PatientSelectionMode;
    patientId: string;
    patientName: string;
    patientPhone: string;
    patientAge: string;
};

export function PatientSelectorCard({
    patients,
    value,
    onChange,
    suggestedPatientNo,
    pendingFollowUps = [],
    errors = {},
    idPrefix = 'desk-patient',
}: {
    patients: Patient[];
    value: DeskPatientState;
    onChange: (next: DeskPatientState) => void;
    suggestedPatientNo?: string;
    pendingFollowUps?: PendingFollowUpSummary[];
    errors?: Record<string, string | undefined>;
    idPrefix?: string;
}) {
    const { t } = useTranslation();
    const [searchQuery, setSearchQuery] = useState('');

    const selectedPatient = useMemo(
        () => patients.find((p) => String(p.id) === value.patientId) ?? null,
        [patients, value.patientId],
    );

    const matchingPatients = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) {
            return patients.slice(0, 8);
        }

        return patients
            .filter(
                (patient) =>
                    patient.name.toLowerCase().includes(q) ||
                    patient.phone.toLowerCase().includes(q) ||
                    patient.patient_no.toLowerCase().includes(q),
            )
            .slice(0, 10);
    }, [patients, searchQuery]);

    const patientFollowUps = useMemo(() => {
        if (value.mode !== 'existing' || !selectedPatient) {
            return [];
        }

        return pendingFollowUps.filter(
            (item) => item.patient_id === selectedPatient.id,
        );
    }, [pendingFollowUps, selectedPatient, value.mode]);

    const isOldPatient =
        selectedPatient !== null &&
        (selectedPatient.appointments_count ?? 0) > 0;

    return (
        <div className="space-y-3 rounded-lg border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">
                        {t('Patient details')}
                    </span>
                    {value.mode === 'existing' && selectedPatient && (
                        <Badge variant={isOldPatient ? 'secondary' : 'default'}>
                            {isOldPatient ? t('Old Patient') : t('New Patient')}
                        </Badge>
                    )}
                    {value.mode === 'new' && suggestedPatientNo && (
                        <Badge variant="outline" className="font-mono text-xs">
                            {t('ID')}: {suggestedPatientNo}
                        </Badge>
                    )}
                </div>

                <div className="flex gap-1.5">
                    <Button
                        type="button"
                        size="sm"
                        variant={
                            value.mode === 'existing' ? 'default' : 'outline'
                        }
                        onClick={() =>
                            onChange({
                                ...value,
                                mode: 'existing',
                            })
                        }
                    >
                        <UserCheck className="mr-1.5 size-3.5" />
                        {t('Existing Patient')}
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant={value.mode === 'new' ? 'default' : 'outline'}
                        onClick={() =>
                            onChange({
                                ...value,
                                mode: 'new',
                                patientId: '',
                            })
                        }
                    >
                        <UserPlus className="mr-1.5 size-3.5" />
                        {t('New Patient')}
                    </Button>
                </div>
            </div>

            {value.mode === 'existing' ? (
                <div className="space-y-2.5">
                    <div className="grid gap-1.5">
                        <Label htmlFor={`${idPrefix}-search`}>
                            {t('Search by phone, patient ID or name')}
                        </Label>
                        <div className="relative">
                            <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                            <Input
                                id={`${idPrefix}-search`}
                                className="pl-8"
                                value={searchQuery}
                                onChange={(event) =>
                                    setSearchQuery(event.target.value)
                                }
                                placeholder={t(
                                    'Type phone number, PAT-0001 or name…',
                                )}
                            />
                        </div>
                    </div>

                    {selectedPatient && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm">
                            <div className="min-w-0">
                                <p className="font-semibold">
                                    {selectedPatient.name}
                                    {selectedPatient.reported_age !== null &&
                                        selectedPatient.reported_age !==
                                            undefined && (
                                            <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                                                ({selectedPatient.reported_age}{' '}
                                                {t('yrs')})
                                            </span>
                                        )}
                                </p>
                                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <span className="font-mono">
                                        {selectedPatient.patient_no}
                                    </span>
                                    <span>•</span>
                                    <span className="inline-flex items-center gap-1 font-mono">
                                        <Phone className="size-3" />
                                        {selectedPatient.phone}
                                    </span>
                                    {selectedPatient.appointments_count !==
                                        undefined && (
                                        <>
                                            <span>•</span>
                                            <span>
                                                {
                                                    selectedPatient.appointments_count
                                                }{' '}
                                                {t('visits')}
                                            </span>
                                        </>
                                    )}
                                </p>
                            </div>
                            <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                    onChange({ ...value, patientId: '' })
                                }
                            >
                                {t('Change')}
                            </Button>
                        </div>
                    )}

                    {(!selectedPatient || searchQuery.trim() !== '') && (
                        <div className="max-h-44 space-y-1 overflow-y-auto rounded-md border p-1">
                            {matchingPatients.length === 0 ? (
                                <div className="flex items-center justify-between gap-2 p-2 text-xs text-muted-foreground">
                                    <span>
                                        {t('No matching patient found.')}
                                    </span>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="secondary"
                                        onClick={() =>
                                            onChange({
                                                mode: 'new',
                                                patientId: '',
                                                patientName: '',
                                                patientPhone:
                                                    searchQuery.trim(),
                                                patientAge: '',
                                            })
                                        }
                                    >
                                        <UserPlus className="mr-1 size-3.5" />
                                        {t('Register new patient')}
                                    </Button>
                                </div>
                            ) : (
                                matchingPatients.map((patient) => {
                                    const active =
                                        String(patient.id) === value.patientId;
                                    return (
                                        <button
                                            key={patient.id}
                                            type="button"
                                            onClick={() => {
                                                onChange({
                                                    ...value,
                                                    mode: 'existing',
                                                    patientId: String(
                                                        patient.id,
                                                    ),
                                                });
                                                setSearchQuery('');
                                            }}
                                            className={cn(
                                                'flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-accent',
                                                active && 'bg-accent',
                                            )}
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate font-medium">
                                                    {patient.name}
                                                </p>
                                                <p className="font-mono text-[11px] text-muted-foreground">
                                                    {patient.patient_no} ·{' '}
                                                    {patient.phone}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                {(patient.appointments_count ??
                                                    0) > 0 && (
                                                    <Badge
                                                        variant="outline"
                                                        className="text-[10px]"
                                                    >
                                                        {
                                                            patient.appointments_count
                                                        }{' '}
                                                        {t('visits')}
                                                    </Badge>
                                                )}
                                                {active && (
                                                    <Check className="size-3.5 text-primary" />
                                                )}
                                            </div>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    )}

                    <InputError message={errors.patient_id} />

                    {patientFollowUps.length > 0 && (
                        <Alert className="border-warning/40 bg-warning/10">
                            <AlertCircle className="size-4 text-warning" />
                            <AlertTitle>
                                {t('Pending follow-up scheduled')}
                            </AlertTitle>
                            <AlertDescription className="text-xs">
                                {patientFollowUps.map((fu) => (
                                    <p key={fu.id}>
                                        {formatDate(fu.visit_date)}
                                        {fu.notes ? ` — ${fu.notes}` : ''}
                                    </p>
                                ))}
                                <span className="font-medium">
                                    {t(
                                        'Booking this serial automatically resolves pending follow-ups for this patient.',
                                    )}
                                </span>
                            </AlertDescription>
                        </Alert>
                    )}
                </div>
            ) : (
                <div className="grid gap-3 sm:grid-cols-3">
                    <div className="grid gap-1.5 sm:col-span-1">
                        <Label htmlFor={`${idPrefix}-phone`}>
                            {t('Phone')} *
                        </Label>
                        <Input
                            id={`${idPrefix}-phone`}
                            value={value.patientPhone}
                            onChange={(event) =>
                                onChange({
                                    ...value,
                                    patientPhone: event.target.value,
                                })
                            }
                            placeholder="01XXXXXXXXX"
                        />
                        <InputError message={errors.patient_phone} />
                    </div>

                    <div className="grid gap-1.5 sm:col-span-1">
                        <Label htmlFor={`${idPrefix}-name`}>
                            {t('Patient name')} *
                        </Label>
                        <Input
                            id={`${idPrefix}-name`}
                            value={value.patientName}
                            onChange={(event) =>
                                onChange({
                                    ...value,
                                    patientName: event.target.value,
                                })
                            }
                            placeholder={t('Full name')}
                        />
                        <InputError message={errors.patient_name} />
                    </div>

                    <div className="grid gap-1.5 sm:col-span-1">
                        <Label htmlFor={`${idPrefix}-age`}>
                            {t('Age (years)')}
                        </Label>
                        <Input
                            id={`${idPrefix}-age`}
                            type="number"
                            min={0}
                            max={150}
                            value={value.patientAge}
                            onChange={(event) =>
                                onChange({
                                    ...value,
                                    patientAge: event.target.value,
                                })
                            }
                            placeholder={t('Optional')}
                        />
                        <InputError message={errors.patient_age} />
                    </div>
                </div>
            )}
        </div>
    );
}
