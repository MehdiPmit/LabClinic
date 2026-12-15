import { AlertCircle, CalendarClock } from 'lucide-react';
import { type FormEvent, useMemo } from 'react';
import { Combobox, type ComboboxOption } from '@/components/app/combobox';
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
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { useZodForm } from '@/hooks/use-zod-form';
import {
    toDateTimeLocalValue,
    todayDateInputValue,
    WEEKDAY_NAMES,
    weekdayLabel,
} from '@/lib/datetime';
import {
    doctorLeaveFormSchema,
    doctorScheduleFormSchema,
    doctorSlotFormSchema,
    generateDoctorSlotsFormSchema,
} from '@/lib/schemas/doctor';
import {
    store as storeLeave,
    update as updateLeave,
} from '@/routes/doctor-leaves';
import {
    store as storeSchedule,
    update as updateSchedule,
} from '@/routes/doctor-schedules';
import {
    generate as generateSlots,
    store as storeSlot,
    update as updateSlot,
} from '@/routes/doctor-slots';
import type {
    Doctor,
    DoctorLeave,
    DoctorSchedule,
    DoctorSlot,
    DoctorSlotStatus,
    SelectOption,
} from '@/types';

function doctorComboboxOptions(doctors: Doctor[]): ComboboxOption[] {
    return doctors.map((doctor) => ({
        value: String(doctor.id),
        label: doctor.user?.name ?? `#${doctor.id}`,
        description:
            [doctor.department?.name, doctor.registration_no]
                .filter(Boolean)
                .join(' · ') ||
            doctor.user?.email ||
            undefined,
        keywords: [
            doctor.user?.name,
            doctor.user?.email,
            doctor.department?.name,
            doctor.registration_no,
        ]
            .filter(Boolean)
            .join(' '),
    }));
}

function addDaysToIsoDate(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const pad = (part: number): string => String(part).padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function DoctorScheduleFormDialog({
    open,
    onOpenChange,
    doctors,
    schedule,
    defaultDoctorId,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    doctors: Doctor[];
    schedule?: DoctorSchedule;
    defaultDoctorId?: string;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {schedule ? t('Edit schedule') : t('New schedule')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Configure weekly consultation hours for slot generation.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <ScheduleFormContent
                        key={`${schedule?.id ?? 'create'}-${defaultDoctorId ?? ''}`}
                        doctors={doctors}
                        schedule={schedule}
                        defaultDoctorId={defaultDoctorId}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function ScheduleFormContent({
    doctors,
    schedule,
    defaultDoctorId,
    onClose,
}: {
    doctors: Doctor[];
    schedule?: DoctorSchedule;
    defaultDoctorId?: string;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const doctorOptions = useMemo(
        () => doctorComboboxOptions(doctors),
        [doctors],
    );

    const { form, errors, validate, setField } = useZodForm(
        {
            doctor_id: schedule
                ? String(schedule.doctor_id)
                : (defaultDoctorId ?? ''),
            weekday: schedule ? String(schedule.weekday) : '1',
            start_time: schedule?.start_time ?? '09:00',
            end_time: schedule?.end_time ?? '17:00',
            slot_minutes: schedule ? String(schedule.slot_minutes) : '20',
        },
        doctorScheduleFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose, preserveScroll: true };
        if (schedule) {
            form.patch(updateSchedule.url(schedule.id), options);
        } else {
            form.post(storeSchedule.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="sched-doctor">{t('Doctor')}</Label>
                <Combobox
                    id="sched-doctor"
                    modal
                    options={doctorOptions}
                    value={form.data.doctor_id}
                    onValueChange={(value) => setField('doctor_id', value)}
                    placeholder={t('Select doctor…')}
                    searchPlaceholder={t('Search doctor or department…')}
                    emptyMessage={t('No doctors found.')}
                />
                <InputError message={errors.doctor_id} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="sched-weekday">{t('Weekday')}</Label>
                    <Select
                        value={form.data.weekday}
                        onValueChange={(value) => setField('weekday', value)}
                    >
                        <SelectTrigger id="sched-weekday">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {WEEKDAY_NAMES.map((day) => (
                                <SelectItem
                                    key={day.value}
                                    value={String(day.value)}
                                >
                                    {t(day.label)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.weekday} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="sched-minutes">{t('Slot minutes')}</Label>
                    <Input
                        id="sched-minutes"
                        type="number"
                        min={5}
                        max={480}
                        value={form.data.slot_minutes}
                        onChange={(event) =>
                            setField('slot_minutes', event.target.value)
                        }
                    />
                    <InputError message={errors.slot_minutes} />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="sched-start">{t('Start time')}</Label>
                    <Input
                        id="sched-start"
                        type="time"
                        value={form.data.start_time}
                        onChange={(event) =>
                            setField('start_time', event.target.value)
                        }
                    />
                    <InputError message={errors.start_time} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="sched-end">{t('End time')}</Label>
                    <Input
                        id="sched-end"
                        type="time"
                        value={form.data.end_time}
                        onChange={(event) =>
                            setField('end_time', event.target.value)
                        }
                    />
                    <InputError message={errors.end_time} />
                </div>
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {schedule ? t('Save changes') : t('Create schedule')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function DoctorLeaveFormDialog({
    open,
    onOpenChange,
    doctors,
    leave,
    defaultDoctorId,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    doctors: Doctor[];
    leave?: DoctorLeave;
    defaultDoctorId?: string;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {leave ? t('Edit leave') : t('Record doctor leave')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Slots falling within leave hours are skipped during generation.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <LeaveFormContent
                        key={`${leave?.id ?? 'create'}-${defaultDoctorId ?? ''}`}
                        doctors={doctors}
                        leave={leave}
                        defaultDoctorId={defaultDoctorId}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function LeaveFormContent({
    doctors,
    leave,
    defaultDoctorId,
    onClose,
}: {
    doctors: Doctor[];
    leave?: DoctorLeave;
    defaultDoctorId?: string;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const doctorOptions = useMemo(
        () => doctorComboboxOptions(doctors),
        [doctors],
    );

    const { form, errors, validate, setField } = useZodForm(
        {
            doctor_id: leave
                ? String(leave.doctor_id)
                : (defaultDoctorId ?? ''),
            starts_at: toDateTimeLocalValue(leave?.starts_at),
            ends_at: toDateTimeLocalValue(leave?.ends_at),
            reason: leave?.reason ?? '',
        },
        doctorLeaveFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose, preserveScroll: true };
        if (leave) {
            form.patch(updateLeave.url(leave.id), options);
        } else {
            form.post(storeLeave.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="leave-doctor">{t('Doctor')}</Label>
                <Combobox
                    id="leave-doctor"
                    modal
                    options={doctorOptions}
                    value={form.data.doctor_id}
                    onValueChange={(value) => setField('doctor_id', value)}
                    placeholder={t('Select doctor…')}
                    searchPlaceholder={t('Search doctor or department…')}
                    emptyMessage={t('No doctors found.')}
                />
                <InputError message={errors.doctor_id} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="leave-starts">{t('Starts at')}</Label>
                    <Input
                        id="leave-starts"
                        type="datetime-local"
                        value={form.data.starts_at}
                        onChange={(event) =>
                            setField('starts_at', event.target.value)
                        }
                    />
                    <InputError message={errors.starts_at} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="leave-ends">{t('Ends at')}</Label>
                    <Input
                        id="leave-ends"
                        type="datetime-local"
                        value={form.data.ends_at}
                        onChange={(event) =>
                            setField('ends_at', event.target.value)
                        }
                    />
                    <InputError message={errors.ends_at} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="leave-reason">{t('Reason')}</Label>
                <Textarea
                    id="leave-reason"
                    value={form.data.reason}
                    onChange={(event) => setField('reason', event.target.value)}
                    rows={3}
                />
                <InputError message={errors.reason} />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {leave ? t('Save changes') : t('Save leave')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function DoctorSlotFormDialog({
    open,
    onOpenChange,
    doctors,
    statuses,
    slot,
    defaultDoctorId,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    doctors: Doctor[];
    statuses: SelectOption[];
    slot?: DoctorSlot;
    defaultDoctorId?: string;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {slot ? t('Edit slot') : t('New slot')}
                    </DialogTitle>
                    <DialogDescription>
                        {t('Create or update an individual consultation slot.')}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <SlotFormContent
                        key={`${slot?.id ?? 'create'}-${defaultDoctorId ?? ''}`}
                        doctors={doctors}
                        statuses={statuses}
                        slot={slot}
                        defaultDoctorId={defaultDoctorId}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function SlotFormContent({
    doctors,
    statuses,
    slot,
    defaultDoctorId,
    onClose,
}: {
    doctors: Doctor[];
    statuses: SelectOption[];
    slot?: DoctorSlot;
    defaultDoctorId?: string;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const doctorOptions = useMemo(
        () => doctorComboboxOptions(doctors),
        [doctors],
    );

    const { form, errors, validate, setField } = useZodForm(
        {
            doctor_id: slot ? String(slot.doctor_id) : (defaultDoctorId ?? ''),
            starts_at: toDateTimeLocalValue(slot?.starts_at),
            ends_at: toDateTimeLocalValue(slot?.ends_at),
            status: (slot?.status ?? 'available') as DoctorSlotStatus,
        },
        doctorSlotFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose, preserveScroll: true };
        if (slot) {
            form.patch(updateSlot.url(slot.id), options);
        } else {
            form.post(storeSlot.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="slot-doctor">{t('Doctor')}</Label>
                <Combobox
                    id="slot-doctor"
                    modal
                    options={doctorOptions}
                    value={form.data.doctor_id}
                    onValueChange={(value) => setField('doctor_id', value)}
                    placeholder={t('Select doctor…')}
                    searchPlaceholder={t('Search doctor or department…')}
                    emptyMessage={t('No doctors found.')}
                />
                <InputError message={errors.doctor_id} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="slot-starts">{t('Starts at')}</Label>
                    <Input
                        id="slot-starts"
                        type="datetime-local"
                        value={form.data.starts_at}
                        onChange={(event) =>
                            setField('starts_at', event.target.value)
                        }
                    />
                    <InputError message={errors.starts_at} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="slot-ends">{t('Ends at')}</Label>
                    <Input
                        id="slot-ends"
                        type="datetime-local"
                        value={form.data.ends_at}
                        onChange={(event) =>
                            setField('ends_at', event.target.value)
                        }
                    />
                    <InputError message={errors.ends_at} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="slot-status">{t('Status')}</Label>
                <Select
                    value={form.data.status}
                    onValueChange={(value) =>
                        setField('status', value as DoctorSlotStatus)
                    }
                >
                    <SelectTrigger id="slot-status">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {statuses.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.status} />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {slot ? t('Save changes') : t('Create slot')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function GenerateSlotsDialog({
    open,
    onOpenChange,
    doctors,
    schedules,
    defaultDoctorId,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    doctors: Doctor[];
    schedules: DoctorSchedule[];
    defaultDoctorId?: string;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{t('Generate slots')}</DialogTitle>
                    <DialogDescription>
                        {t(
                            'Build slots automatically from weekly schedules while skipping leaves and existing slots.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <GenerateSlotsContent
                        key={`gen-${defaultDoctorId ?? doctors[0]?.id ?? 'none'}`}
                        doctors={doctors}
                        schedules={schedules}
                        defaultDoctorId={defaultDoctorId}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function GenerateSlotsContent({
    doctors,
    schedules,
    defaultDoctorId,
    onClose,
}: {
    doctors: Doctor[];
    schedules: DoctorSchedule[];
    defaultDoctorId?: string;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const today = todayDateInputValue();
    const doctorOptions = useMemo(
        () => doctorComboboxOptions(doctors),
        [doctors],
    );

    const { form, errors, validate, setField } = useZodForm(
        {
            doctor_id:
                defaultDoctorId ?? (doctors[0] ? String(doctors[0].id) : ''),
            from_date: today,
            to_date: addDaysToIsoDate(6),
        },
        generateDoctorSlotsFormSchema,
        t,
    );

    const selectedDoctorSchedules = useMemo(() => {
        if (!form.data.doctor_id) {
            return [];
        }

        const doctorId = Number(form.data.doctor_id);
        const doctor = doctors.find((item) => item.id === doctorId);
        const source =
            doctor?.schedules ??
            schedules.filter((item) => item.doctor_id === doctorId);

        return [...source].sort(
            (a, b) =>
                a.weekday - b.weekday ||
                a.start_time.localeCompare(b.start_time),
        );
    }, [doctors, schedules, form.data.doctor_id]);

    const applyDateRange = (days: number) => {
        setField('from_date', today);
        setField('to_date', addDaysToIsoDate(days));
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        form.post(generateSlots.url(), {
            onSuccess: onClose,
            preserveScroll: true,
        });
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="gen-doctor">{t('Doctor')}</Label>
                <Combobox
                    id="gen-doctor"
                    modal
                    options={doctorOptions}
                    value={form.data.doctor_id}
                    onValueChange={(value) => setField('doctor_id', value)}
                    placeholder={t('Select doctor…')}
                    searchPlaceholder={t('Search doctor or department…')}
                    emptyMessage={t('No doctors found.')}
                />
                <InputError message={errors.doctor_id} />
            </div>

            {form.data.doctor_id && (
                <div className="rounded-lg border border-border/70 bg-muted/20 p-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <CalendarClock className="size-3.5" />
                        <span>{t('Active weekly schedules')}</span>
                    </div>
                    {selectedDoctorSchedules.length === 0 ? (
                        <div className="mt-2 flex items-start gap-2 text-xs text-amber-600 dark:text-amber-400">
                            <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                            <span>
                                {t(
                                    'No weekly schedule configured for this doctor yet. Add a weekly schedule first so slots can be generated.',
                                )}
                            </span>
                        </div>
                    ) : (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {selectedDoctorSchedules.map((item) => (
                                <Badge
                                    key={item.id}
                                    variant="secondary"
                                    className="font-normal"
                                >
                                    {t(weekdayLabel(item.weekday)).slice(0, 3)}{' '}
                                    {item.start_time.slice(0, 5)}–
                                    {item.end_time.slice(0, 5)} (
                                    {item.slot_minutes}m)
                                </Badge>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                        {t('Date range presets')}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 text-xs"
                            onClick={() => applyDateRange(0)}
                        >
                            {t('Today')}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 text-xs"
                            onClick={() => applyDateRange(6)}
                        >
                            {t('7 days')}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 text-xs"
                            onClick={() => applyDateRange(13)}
                        >
                            {t('14 days')}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 text-xs"
                            onClick={() => applyDateRange(29)}
                        >
                            {t('30 days')}
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2">
                        <Label htmlFor="gen-from">{t('From date')}</Label>
                        <Input
                            id="gen-from"
                            type="date"
                            value={form.data.from_date}
                            onChange={(event) =>
                                setField('from_date', event.target.value)
                            }
                        />
                        <InputError message={errors.from_date} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="gen-to">{t('To date')}</Label>
                        <Input
                            id="gen-to"
                            type="date"
                            value={form.data.to_date}
                            onChange={(event) =>
                                setField('to_date', event.target.value)
                            }
                        />
                        <InputError message={errors.to_date} />
                    </div>
                </div>
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button
                    type="submit"
                    disabled={
                        form.processing || selectedDoctorSchedules.length === 0
                    }
                >
                    {form.processing && <Spinner className="mr-2" />}
                    {t('Generate slots')}
                </Button>
            </DialogFooter>
        </form>
    );
}
