import { Head } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { BellRing, Pencil, Plus, X } from 'lucide-react';
import type { FormEvent } from 'react';
import { useMemo, useState } from 'react';
import { Combobox, type ComboboxOption } from '@/components/app/combobox';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { PageHeader } from '@/components/app/page-header';
import InputError from '@/components/input-error';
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
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { useCan } from '@/hooks/use-can';
import {
    useDataTableFilters,
    type TableFilters,
} from '@/hooks/use-data-table-filters';
import { useTranslation } from '@/hooks/use-translation';
import { useZodForm } from '@/hooks/use-zod-form';
import { formatDateTime } from '@/lib/format';
import { reminderPreferenceFormSchema } from '@/lib/schemas/reminder-preference';
import { index as patientsIndex } from '@/routes/patients';
import { index, upsert } from '@/routes/reminder-preferences';
import type { Paginated, Patient, ReminderPreference } from '@/types';

type Filters = {
    search?: string | null;
    patient_id?: string | number | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    preferences: Paginated<ReminderPreference>;
    filters: Filters;
    patients: Patient[];
};

function buildPatientOptions(patients: Patient[]): ComboboxOption[] {
    return patients.map((patient) => ({
        value: String(patient.id),
        label: `${patient.name} (${patient.patient_no})`,
        description: patient.phone,
        keywords: `${patient.name} ${patient.patient_no} ${patient.phone}`,
    }));
}

function PreferenceDialog({
    open,
    onOpenChange,
    patients,
    patientOptions,
    existingPreferences,
    defaultPatientId,
    preference,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    patients: Patient[];
    patientOptions: ComboboxOption[];
    existingPreferences: ReminderPreference[];
    defaultPatientId?: string;
    preference?: ReminderPreference;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {preference
                            ? t('Edit reminder preferences')
                            : t('Configure reminder preferences')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Control SMS reminder opt-in settings for a patient.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <PreferenceFormContent
                        key={preference?.id ?? defaultPatientId ?? 'upsert'}
                        patients={patients}
                        patientOptions={patientOptions}
                        existingPreferences={existingPreferences}
                        defaultPatientId={defaultPatientId}
                        preference={preference}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function PreferenceFormContent({
    patients,
    patientOptions,
    existingPreferences,
    defaultPatientId,
    preference,
    onClose,
}: {
    patients: Patient[];
    patientOptions: ComboboxOption[];
    existingPreferences: ReminderPreference[];
    defaultPatientId?: string;
    preference?: ReminderPreference;
    onClose: () => void;
}) {
    const { t } = useTranslation();

    const initialPatientId = preference
        ? String(preference.patient_id)
        : (defaultPatientId ?? '');

    const initialExisting =
        preference ??
        existingPreferences.find(
            (item) => String(item.patient_id) === initialPatientId,
        );

    const { form, errors, validate, setField } = useZodForm(
        {
            patient_id: initialPatientId,
            medicine_sms: initialExisting?.medicine_sms ?? true,
            visit_sms: initialExisting?.visit_sms ?? true,
            followup_sms: initialExisting?.followup_sms ?? true,
        },
        reminderPreferenceFormSchema,
        t,
    );

    const selectedPatient = useMemo(
        () =>
            patients.find(
                (patient) => String(patient.id) === form.data.patient_id,
            ),
        [patients, form.data.patient_id],
    );

    const handlePatientChange = (nextPatientId: string) => {
        setField('patient_id', nextPatientId);

        if (!preference) {
            const matched = existingPreferences.find(
                (item) => String(item.patient_id) === nextPatientId,
            );
            if (matched) {
                setField('medicine_sms', matched.medicine_sms);
                setField('visit_sms', matched.visit_sms);
                setField('followup_sms', matched.followup_sms);
            }
        }
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        form.post(upsert.url(), { onSuccess: onClose });
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="pref-patient">{t('Patient')}</Label>
                <Combobox
                    id="pref-patient"
                    modal
                    options={patientOptions}
                    value={form.data.patient_id}
                    onValueChange={handlePatientChange}
                    placeholder={t('Select patient')}
                    searchPlaceholder={t(
                        'Search by name, patient ID, or phone…',
                    )}
                    emptyMessage={t('No matching clients found.')}
                />
                {selectedPatient && (
                    <p className="text-xs text-muted-foreground">
                        {selectedPatient.patient_no} · {selectedPatient.phone}
                    </p>
                )}
                <InputError message={errors.patient_id} />
            </div>

            <div className="space-y-3 rounded-lg border p-3">
                <div className="flex items-center justify-between gap-4">
                    <Label htmlFor="pref-med">{t('Medicine SMS')}</Label>
                    <Switch
                        id="pref-med"
                        checked={form.data.medicine_sms}
                        onCheckedChange={(checked) =>
                            setField('medicine_sms', checked)
                        }
                    />
                </div>
                <div className="flex items-center justify-between gap-4">
                    <Label htmlFor="pref-visit">{t('Visit SMS')}</Label>
                    <Switch
                        id="pref-visit"
                        checked={form.data.visit_sms}
                        onCheckedChange={(checked) =>
                            setField('visit_sms', checked)
                        }
                    />
                </div>
                <div className="flex items-center justify-between gap-4">
                    <Label htmlFor="pref-followup">{t('Follow-up SMS')}</Label>
                    <Switch
                        id="pref-followup"
                        checked={form.data.followup_sms}
                        onCheckedChange={(checked) =>
                            setField('followup_sms', checked)
                        }
                    />
                </div>
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {t('Save preferences')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export default function ReminderPreferencesIndex({
    preferences,
    filters,
    patients,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const [search, setSearch] = useState(filters.search ?? '');
    const [patientFilter, setPatientFilter] = useState(
        filters.patient_id ? String(filters.patient_id) : 'all',
    );
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<ReminderPreference | undefined>(
        undefined,
    );

    const patientOptions = useMemo(
        () => buildPatientOptions(patients),
        [patients],
    );

    const filterPatientOptions = useMemo<ComboboxOption[]>(
        () => [{ value: 'all', label: t('All clients') }, ...patientOptions],
        [patientOptions, t],
    );

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const hasActiveFilters = search.trim() !== '' || patientFilter !== 'all';

    const clearFilters = () => {
        setSearch('');
        setPatientFilter('all');
        apply({ search: undefined, patient_id: undefined, page: 1 }, true);
    };

    const columns: ColumnDef<ReminderPreference>[] = [
        {
            id: 'patient',
            header: () => t('Patient'),
            cell: ({ row }) => (
                <div className="min-w-0">
                    <p className="truncate font-medium">
                        {row.original.patient?.name ??
                            `#${row.original.patient_id}`}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                        {row.original.patient?.patient_no} ·{' '}
                        {row.original.patient?.phone}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'medicine_sms',
            header: () => t('Medicine SMS'),
            cell: ({ row }) => (
                <Badge
                    variant={row.original.medicine_sms ? 'default' : 'outline'}
                >
                    {row.original.medicine_sms ? t('Enabled') : t('Disabled')}
                </Badge>
            ),
        },
        {
            accessorKey: 'visit_sms',
            header: () => t('Visit SMS'),
            cell: ({ row }) => (
                <Badge variant={row.original.visit_sms ? 'default' : 'outline'}>
                    {row.original.visit_sms ? t('Enabled') : t('Disabled')}
                </Badge>
            ),
        },
        {
            accessorKey: 'followup_sms',
            header: () => t('Follow-up SMS'),
            cell: ({ row }) => (
                <Badge
                    variant={row.original.followup_sms ? 'default' : 'outline'}
                >
                    {row.original.followup_sms ? t('Enabled') : t('Disabled')}
                </Badge>
            ),
        },
        {
            accessorKey: 'updated_at',
            header: () => t('Updated'),
            cell: ({ row }) => formatDateTime(row.original.updated_at),
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) =>
                can('reminder-preference.update') ? (
                    <div className="flex justify-end">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                                setEditing(row.original);
                                setDialogOpen(true);
                            }}
                            aria-label={t('Edit')}
                        >
                            <Pencil className="size-4" />
                        </Button>
                    </div>
                ) : null,
        },
    ];

    return (
        <>
            <Head title={t('Reminder Preferences')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Reminder Preferences')}
                    description={t(
                        'Configure SMS notification consent for medicines, visits and follow-ups.',
                    )}
                    actions={
                        can('reminder-preference.update') ? (
                            <Button
                                onClick={() => {
                                    setEditing(undefined);
                                    setDialogOpen(true);
                                }}
                            >
                                <Plus />
                                {t('Set preference')}
                            </Button>
                        ) : undefined
                    }
                />

                <DataTableToolbar
                    searchValue={search}
                    onSearchChange={(value) => {
                        setSearch(value);
                        apply({ search: value, page: 1 });
                    }}
                    searchPlaceholder={t(
                        'Search by client name, ID, or phone…',
                    )}
                >
                    <Combobox
                        className="w-full sm:w-64"
                        value={patientFilter}
                        onValueChange={(value) => {
                            setPatientFilter(value);
                            apply(
                                {
                                    patient_id:
                                        value === 'all' ? undefined : value,
                                    page: 1,
                                },
                                true,
                            );
                        }}
                        options={filterPatientOptions}
                        placeholder={t('All clients')}
                        searchPlaceholder={t(
                            'Search by name, patient ID, or phone…',
                        )}
                        emptyMessage={t('No matching clients found.')}
                    />
                    {hasActiveFilters && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={clearFilters}
                            disabled={isLoading}
                        >
                            <X className="size-4" />
                            {t('Clear')}
                        </Button>
                    )}
                    <DataTablePerPage
                        value={preferences.meta.per_page}
                        disabled={isLoading}
                        onChange={(perPage) =>
                            apply({ per_page: perPage, page: 1 }, true)
                        }
                    />
                </DataTableToolbar>

                <div className="space-y-4">
                    <DataTable
                        columns={columns}
                        data={preferences.data}
                        isLoading={isLoading}
                        emptyState={{
                            icon: BellRing,
                            title: t('No reminder preferences set'),
                            description: t(
                                'Save SMS notification preferences for patients.',
                            ),
                        }}
                    />

                    <DataTablePagination
                        meta={preferences.meta}
                        disabled={isLoading}
                        onPageChange={(page) => apply({ page }, true)}
                    />
                </div>
            </div>

            <PreferenceDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                patients={patients}
                patientOptions={patientOptions}
                existingPreferences={preferences.data}
                defaultPatientId={
                    patientFilter !== 'all' ? patientFilter : undefined
                }
                preference={editing}
            />
        </>
    );
}

ReminderPreferencesIndex.layout = {
    breadcrumbs: [
        { title: 'Patients', href: patientsIndex() },
        { title: 'Reminder Preferences', href: index() },
    ],
};
