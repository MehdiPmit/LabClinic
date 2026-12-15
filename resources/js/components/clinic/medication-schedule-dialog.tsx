import { Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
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
import { toDateInputValue, todayDateInputValue } from '@/lib/datetime';
import { medicationScheduleFormSchema } from '@/lib/schemas/clinical';
import { store, update } from '@/routes/medication-schedules';
import type {
    MedicationSchedule,
    MedicationScheduleStatus,
    PrescriptionItem,
    SelectOption,
} from '@/types';

function itemLabel(item: PrescriptionItem): string {
    const rxNo =
        item.prescription?.prescription_no ?? `#${item.prescription_id}`;
    const patient = item.prescription?.consultation?.appointment?.patient?.name;

    return patient
        ? `${rxNo} · ${patient} — ${item.medicine_name} (${item.dose})`
        : `${rxNo} — ${item.medicine_name} (${item.dose})`;
}

export function MedicationScheduleFormDialog({
    open,
    onOpenChange,
    statuses,
    prescriptionItems,
    schedule,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    statuses: SelectOption[];
    prescriptionItems: PrescriptionItem[];
    schedule?: MedicationSchedule;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {schedule
                            ? t('Edit medication schedule')
                            : t('New medication schedule')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Define daily dosage times and treatment dates for a prescribed medicine.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <MedicationScheduleFormContent
                        key={schedule?.id ?? 'create'}
                        statuses={statuses}
                        prescriptionItems={prescriptionItems}
                        schedule={schedule}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function MedicationScheduleFormContent({
    statuses,
    prescriptionItems,
    schedule,
    onClose,
}: {
    statuses: SelectOption[];
    prescriptionItems: PrescriptionItem[];
    schedule?: MedicationSchedule;
    onClose: () => void;
}) {
    const { t } = useTranslation();

    const defaultTimes =
        schedule?.times && schedule.times.length > 0
            ? schedule.times.map((mt) => mt.taking_time.slice(0, 5))
            : ['08:00', '20:00'];

    const { form, errors, validate, setField } = useZodForm(
        {
            prescription_item_id: schedule
                ? String(schedule.prescription_item_id)
                : '',
            start_date: schedule
                ? toDateInputValue(schedule.start_date)
                : todayDateInputValue(),
            end_date: schedule
                ? toDateInputValue(schedule.end_date)
                : todayDateInputValue(),
            status: (schedule?.status ?? 'active') as MedicationScheduleStatus,
            taking_times: defaultTimes,
        },
        medicationScheduleFormSchema,
        t,
    );

    const optionsList =
        schedule?.prescription_item &&
        !prescriptionItems.some(
            (item) => item.id === schedule.prescription_item_id,
        )
            ? [schedule.prescription_item, ...prescriptionItems]
            : prescriptionItems;

    const updateTime = (index: number, value: string) => {
        setField(
            'taking_times',
            form.data.taking_times.map((item, idx) =>
                idx === index ? value : item,
            ),
        );
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose };
        if (schedule) {
            form.patch(update.url(schedule.id), options);
        } else {
            form.post(store.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="ms-item">{t('Prescribed medicine')}</Label>
                <Select
                    value={form.data.prescription_item_id}
                    onValueChange={(value) =>
                        setField('prescription_item_id', value)
                    }
                >
                    <SelectTrigger id="ms-item">
                        <SelectValue
                            placeholder={t('Select prescription item')}
                        />
                    </SelectTrigger>
                    <SelectContent>
                        {optionsList.map((item) => (
                            <SelectItem key={item.id} value={String(item.id)}>
                                {itemLabel(item)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.prescription_item_id} />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <div className="grid gap-2">
                    <Label htmlFor="ms-start">{t('Start date')}</Label>
                    <Input
                        id="ms-start"
                        type="date"
                        value={form.data.start_date}
                        onChange={(event) =>
                            setField('start_date', event.target.value)
                        }
                    />
                    <InputError message={errors.start_date} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="ms-end">{t('End date')}</Label>
                    <Input
                        id="ms-end"
                        type="date"
                        value={form.data.end_date}
                        onChange={(event) =>
                            setField('end_date', event.target.value)
                        }
                    />
                    <InputError message={errors.end_date} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="ms-status">{t('Status')}</Label>
                    <Select
                        value={form.data.status}
                        onValueChange={(value) =>
                            setField(
                                'status',
                                value as MedicationScheduleStatus,
                            )
                        }
                    >
                        <SelectTrigger id="ms-status">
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

            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <Label>{t('Daily taking times')}</Label>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                            setField('taking_times', [
                                ...form.data.taking_times,
                                '12:00',
                            ])
                        }
                    >
                        <Plus className="mr-1 size-4" />
                        {t('Add time')}
                    </Button>
                </div>

                <InputError message={errors.taking_times} />

                <div className="space-y-2">
                    {form.data.taking_times.map((time, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                            <Input
                                type="time"
                                value={time}
                                onChange={(event) =>
                                    updateTime(idx, event.target.value)
                                }
                            />
                            {form.data.taking_times.length > 1 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() =>
                                        setField(
                                            'taking_times',
                                            form.data.taking_times.filter(
                                                (_, i) => i !== idx,
                                            ),
                                        )
                                    }
                                    aria-label={t('Remove time')}
                                >
                                    <Trash2 className="size-4 text-destructive" />
                                </Button>
                            )}
                        </div>
                    ))}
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
