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
import { departmentFormSchema } from '@/lib/schemas/doctor';
import { store, update } from '@/routes/departments';
import type { Department, DepartmentStatus, SelectOption } from '@/types';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    statuses: SelectOption[];
    department?: Department;
};

function DepartmentFormContent({
    statuses,
    department,
    onClose,
}: {
    statuses: SelectOption[];
    department?: Department;
    onClose: () => void;
}) {
    const { t } = useTranslation();

    const { form, errors, validate, setField } = useZodForm(
        {
            name: department?.name ?? '',
            status: (department?.status ?? 'active') as DepartmentStatus,
        },
        departmentFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }

        const options = { onSuccess: onClose };
        if (department) {
            form.patch(update.url(department.id), options);
        } else {
            form.post(store.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="department-name">{t('Name')}</Label>
                <Input
                    id="department-name"
                    value={form.data.name}
                    onChange={(event) => setField('name', event.target.value)}
                    placeholder={t('Cardiology')}
                    aria-invalid={Boolean(errors.name)}
                    autoFocus
                    required
                />
                <InputError message={errors.name} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="department-status">{t('Status')}</Label>
                <Select
                    value={form.data.status}
                    onValueChange={(value) =>
                        setField('status', value as DepartmentStatus)
                    }
                >
                    <SelectTrigger id="department-status">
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
                    {department ? t('Save changes') : t('Create department')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function DepartmentFormDialog({
    open,
    onOpenChange,
    statuses,
    department,
}: Props) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {department
                            ? t('Edit department')
                            : t('New department')}
                    </DialogTitle>
                    <DialogDescription>
                        {department
                            ? t('Update department details and availability.')
                            : t('Add a clinical department to the directory.')}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <DepartmentFormContent
                        key={department?.id ?? 'create'}
                        statuses={statuses}
                        department={department}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}
