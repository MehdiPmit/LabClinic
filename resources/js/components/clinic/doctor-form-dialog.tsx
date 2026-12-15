import {
    CalendarClock,
    Plus,
    Stethoscope,
    Trash2,
    UserPlus,
} from 'lucide-react';
import { type FormEvent, useMemo } from 'react';
import { Combobox } from '@/components/app/combobox';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import { useZodForm } from '@/hooks/use-zod-form';
import { WEEKDAY_NAMES } from '@/lib/datetime';
import {
    type DoctorFormValues,
    type DoctorScheduleEntryValues,
    doctorFormSchema,
} from '@/lib/schemas/doctor';
import { store, update } from '@/routes/doctors';
import type { Department, Doctor, DoctorStatus, SelectOption } from '@/types';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    statuses: SelectOption[];
    departments: Department[];
    doctor?: Doctor;
};

const SUN_THU_WEEKDAYS = [0, 1, 2, 3, 4];
const MON_FRI_WEEKDAYS = [1, 2, 3, 4, 5];

function initialSchedulesFor(doctor?: Doctor): DoctorScheduleEntryValues[] {
    if (!doctor?.schedules || doctor.schedules.length === 0) {
        return [];
    }

    return [...doctor.schedules]
        .sort(
            (a, b) =>
                a.weekday - b.weekday ||
                a.start_time.localeCompare(b.start_time),
        )
        .map((schedule) => ({
            weekday: String(schedule.weekday),
            start_time: schedule.start_time.slice(0, 5),
            end_time: schedule.end_time.slice(0, 5),
            slot_minutes: String(schedule.slot_minutes),
        }));
}

function DoctorFormContent({
    statuses,
    departments,
    doctor,
    onClose,
}: {
    statuses: SelectOption[];
    departments: Department[];
    doctor?: Doctor;
    onClose: () => void;
}) {
    const { t } = useTranslation();

    const departmentOptions = useMemo(
        () =>
            departments
                .filter(
                    (department) =>
                        department.status === 'active' ||
                        department.id === doctor?.department_id,
                )
                .map((department) => ({
                    value: String(department.id),
                    label: department.name,
                    description:
                        department.status === 'inactive'
                            ? t('Inactive')
                            : undefined,
                })),
        [departments, doctor?.department_id, t],
    );

    const { form, errors, validate, setField } = useZodForm<DoctorFormValues>(
        {
            account_mode: doctor ? 'existing' : 'create',
            user_id: doctor ? String(doctor.user_id) : '',
            name: doctor?.user?.name ?? '',
            email: doctor?.user?.email ?? '',
            password: '',
            department_id: doctor ? String(doctor.department_id) : '',
            registration_no: doctor?.registration_no ?? '',
            visit_fee: doctor ? String(doctor.visit_fee) : '0.00',
            status: (doctor?.status ?? 'active') as DoctorStatus,
            schedules: initialSchedulesFor(doctor),
        },
        doctorFormSchema,
        t,
    );

    const addScheduleRow = () => {
        const usedWeekdays = new Set(
            form.data.schedules.map((item) => Number(item.weekday)),
        );
        const nextWeekday =
            WEEKDAY_NAMES.find((day) => !usedWeekdays.has(day.value))?.value ??
            1;

        setField('schedules', [
            ...form.data.schedules,
            {
                weekday: String(nextWeekday),
                start_time: '09:00',
                end_time: '17:00',
                slot_minutes: '20',
            },
        ]);
    };

    const applyPreset = (weekdays: number[]) => {
        setField(
            'schedules',
            weekdays.map((weekday) => ({
                weekday: String(weekday),
                start_time: '09:00',
                end_time: '17:00',
                slot_minutes: '20',
            })),
        );
    };

    const updateScheduleRow = (
        index: number,
        key: keyof DoctorScheduleEntryValues,
        value: string,
    ) => {
        const next = form.data.schedules.map((row, rowIndex) =>
            rowIndex === index ? { ...row, [key]: value } : row,
        );
        setField('schedules', next);
    };

    const removeScheduleRow = (index: number) => {
        setField(
            'schedules',
            form.data.schedules.filter((_, rowIndex) => rowIndex !== index),
        );
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }

        const options = { onSuccess: onClose };
        if (doctor) {
            form.patch(update.url(doctor.id), options);
        } else {
            form.post(store.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <div className="max-h-[70vh] space-y-6 overflow-y-auto pr-1">
                <section className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <UserPlus className="size-4 text-muted-foreground" />
                            <h3 className="text-sm font-medium">
                                {t('Account & identity')}
                            </h3>
                        </div>
                        {doctor && (
                            <Badge variant="outline">
                                {t('Linked account')}
                            </Badge>
                        )}
                    </div>

                    <div className="space-y-3 rounded-lg border border-border/70 bg-muted/20 p-3.5">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="doctor-name">
                                    {t('Full name')}
                                </Label>
                                <Input
                                    id="doctor-name"
                                    value={form.data.name}
                                    onChange={(event) =>
                                        setField('name', event.target.value)
                                    }
                                    placeholder={t('Dr. Ayesha Rahman')}
                                    required
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="doctor-email">
                                    {t('Email address')}
                                </Label>
                                <Input
                                    id="doctor-email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(event) =>
                                        setField('email', event.target.value)
                                    }
                                    placeholder={t('doctor@labclinic.test')}
                                    required
                                />
                                <InputError message={errors.email} />
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="doctor-password">
                                {doctor
                                    ? t('New password (optional)')
                                    : t('Password (optional)')}
                            </Label>
                            <Input
                                id="doctor-password"
                                type="password"
                                value={form.data.password}
                                onChange={(event) =>
                                    setField('password', event.target.value)
                                }
                                placeholder={
                                    doctor
                                        ? t(
                                              'Leave blank to keep current password',
                                          )
                                        : t('Leave blank to auto-generate')
                                }
                            />
                            <p className="text-xs text-muted-foreground">
                                {doctor
                                    ? t(
                                          'Update the linked user account name, email, or password.',
                                      )
                                    : t(
                                          'Automatically creates and links an active user account for this doctor.',
                                      )}
                            </p>
                            <InputError message={errors.password} />
                        </div>
                    </div>
                </section>

                <Separator />

                <section className="space-y-3">
                    <div className="flex items-center gap-2">
                        <Stethoscope className="size-4 text-muted-foreground" />
                        <h3 className="text-sm font-medium">
                            {t('Clinical profile & fee')}
                        </h3>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-1.5">
                            <Label htmlFor="doctor-department">
                                {t('Department')}
                            </Label>
                            <Combobox
                                id="doctor-department"
                                modal
                                options={departmentOptions}
                                value={form.data.department_id}
                                onValueChange={(value) =>
                                    setField('department_id', value)
                                }
                                placeholder={t('Select department…')}
                                searchPlaceholder={t('Search departments…')}
                                emptyMessage={t('No departments found.')}
                            />
                            <InputError message={errors.department_id} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="doctor-status">{t('Status')}</Label>
                            <Select
                                value={form.data.status}
                                onValueChange={(value) =>
                                    setField('status', value as DoctorStatus)
                                }
                            >
                                <SelectTrigger id="doctor-status">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {statuses.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.status} />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-1.5">
                            <Label htmlFor="doctor-reg">
                                {t('Registration no.')}
                            </Label>
                            <Input
                                id="doctor-reg"
                                value={form.data.registration_no}
                                onChange={(event) =>
                                    setField(
                                        'registration_no',
                                        event.target.value,
                                    )
                                }
                                placeholder={t('BMDC-12345')}
                            />
                            <InputError message={errors.registration_no} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="doctor-fee">{t('Visit fee')}</Label>
                            <Input
                                id="doctor-fee"
                                type="number"
                                step="0.01"
                                min="0"
                                value={form.data.visit_fee}
                                onChange={(event) =>
                                    setField('visit_fee', event.target.value)
                                }
                                required
                            />
                            <InputError message={errors.visit_fee} />
                        </div>
                    </div>
                </section>

                <Separator />

                <section className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                            <div className="flex items-center gap-2">
                                <CalendarClock className="size-4 text-muted-foreground" />
                                <h3 className="text-sm font-medium">
                                    {t('Weekly consultation schedule')}
                                </h3>
                                {form.data.schedules.length > 0 && (
                                    <Badge variant="secondary">
                                        {form.data.schedules.length}
                                    </Badge>
                                )}
                            </div>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                                {t(
                                    'Configure recurring weekly shifts for appointment slot generation.',
                                )}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => applyPreset(SUN_THU_WEEKDAYS)}
                            >
                                {t('Sun–Thu')}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => applyPreset(MON_FRI_WEEKDAYS)}
                            >
                                {t('Mon–Fri')}
                            </Button>
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={addScheduleRow}
                            >
                                <Plus className="mr-1 size-3.5" />
                                {t('Add shift')}
                            </Button>
                        </div>
                    </div>

                    {form.data.schedules.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                            {t(
                                'No weekly schedule configured yet. Apply a preset or click Add shift.',
                            )}
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {form.data.schedules.map((row, index) => (
                                <div
                                    key={index}
                                    className="rounded-lg border border-border/70 bg-muted/20 p-2.5"
                                >
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1.4fr_1fr_1fr_0.9fr_auto] sm:items-end">
                                        <div className="grid gap-1">
                                            <Label
                                                htmlFor={`schedule-day-${index}`}
                                                className="text-xs text-muted-foreground"
                                            >
                                                {t('Day')}
                                            </Label>
                                            <Select
                                                value={row.weekday}
                                                onValueChange={(value) =>
                                                    updateScheduleRow(
                                                        index,
                                                        'weekday',
                                                        value,
                                                    )
                                                }
                                            >
                                                <SelectTrigger
                                                    id={`schedule-day-${index}`}
                                                    className="h-9"
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {WEEKDAY_NAMES.map(
                                                        (day) => (
                                                            <SelectItem
                                                                key={day.value}
                                                                value={String(
                                                                    day.value,
                                                                )}
                                                            >
                                                                {t(day.label)}
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="grid gap-1">
                                            <Label
                                                htmlFor={`schedule-start-${index}`}
                                                className="text-xs text-muted-foreground"
                                            >
                                                {t('Start')}
                                            </Label>
                                            <Input
                                                id={`schedule-start-${index}`}
                                                type="time"
                                                className="h-9"
                                                value={row.start_time}
                                                onChange={(event) =>
                                                    updateScheduleRow(
                                                        index,
                                                        'start_time',
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                        </div>

                                        <div className="grid gap-1">
                                            <Label
                                                htmlFor={`schedule-end-${index}`}
                                                className="text-xs text-muted-foreground"
                                            >
                                                {t('End')}
                                            </Label>
                                            <Input
                                                id={`schedule-end-${index}`}
                                                type="time"
                                                className="h-9"
                                                value={row.end_time}
                                                onChange={(event) =>
                                                    updateScheduleRow(
                                                        index,
                                                        'end_time',
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                        </div>

                                        <div className="grid gap-1">
                                            <Label
                                                htmlFor={`schedule-slot-${index}`}
                                                className="text-xs text-muted-foreground"
                                            >
                                                {t('Slot (min)')}
                                            </Label>
                                            <Input
                                                id={`schedule-slot-${index}`}
                                                type="number"
                                                min="5"
                                                max="480"
                                                className="h-9"
                                                value={row.slot_minutes}
                                                onChange={(event) =>
                                                    updateScheduleRow(
                                                        index,
                                                        'slot_minutes',
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                        </div>

                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-9 w-9 text-muted-foreground hover:text-destructive"
                                            aria-label={t('Remove shift')}
                                            onClick={() =>
                                                removeScheduleRow(index)
                                            }
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>

                                    <div className="mt-1 space-y-0.5">
                                        <InputError
                                            message={
                                                errors[
                                                    `schedules.${index}.weekday`
                                                ]
                                            }
                                        />
                                        <InputError
                                            message={
                                                errors[
                                                    `schedules.${index}.start_time`
                                                ]
                                            }
                                        />
                                        <InputError
                                            message={
                                                errors[
                                                    `schedules.${index}.end_time`
                                                ]
                                            }
                                        />
                                        <InputError
                                            message={
                                                errors[
                                                    `schedules.${index}.slot_minutes`
                                                ]
                                            }
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    <InputError message={errors.schedules} />
                </section>
            </div>

            <DialogFooter className="border-t pt-4">
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {doctor
                        ? t('Save doctor setup')
                        : t('Complete doctor setup')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function DoctorFormDialog({
    open,
    onOpenChange,
    statuses,
    departments,
    doctor,
}: Props) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        {doctor ? t('Doctor setup') : t('New doctor setup')}
                    </DialogTitle>
                    <DialogDescription>
                        {doctor
                            ? t(
                                  'Update doctor account, clinical details, and weekly consultation schedule.',
                              )
                            : t(
                                  'Create a doctor account, assign clinical details, and configure weekly shifts.',
                              )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <DoctorFormContent
                        key={doctor?.id ?? 'create'}
                        statuses={statuses}
                        departments={departments}
                        doctor={doctor}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}
