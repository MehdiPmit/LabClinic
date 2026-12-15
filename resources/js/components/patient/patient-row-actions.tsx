import { Link } from '@inertiajs/react';
import {
    CalendarPlus,
    MoreHorizontal,
    Pencil,
    Receipt,
    Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCan } from '@/hooks/use-can';
import { useTranslation } from '@/hooks/use-translation';
import { index as appointmentsIndex } from '@/routes/appointments';
import { index as billsIndex } from '@/routes/bills';
import type { Patient } from '@/types';

type Props = {
    patient: Patient;
    onEdit: (patient: Patient) => void;
    onDelete: (patient: Patient) => void;
};

export function PatientRowActions({ patient, onEdit, onDelete }: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const canBookSerial = can('appointment.create');
    const canCreateBill = can('bill.create');
    const canEdit = can('patient.update');
    const canDelete = can('patient.delete');

    if (!canBookSerial && !canCreateBill && !canEdit && !canDelete) {
        return null;
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t('Actions for :name', { name: patient.name })}
                >
                    <MoreHorizontal className="size-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
                {canBookSerial && (
                    <DropdownMenuItem asChild>
                        <Link
                            href={appointmentsIndex({
                                query: { patient_id: patient.id },
                            })}
                        >
                            <CalendarPlus className="mr-2 size-4" />
                            {t('Book serial')}
                        </Link>
                    </DropdownMenuItem>
                )}

                {canCreateBill && (
                    <DropdownMenuItem asChild>
                        <Link
                            href={billsIndex({
                                query: { patient_id: patient.id },
                            })}
                        >
                            <Receipt className="mr-2 size-4" />
                            {t('Create bill')}
                        </Link>
                    </DropdownMenuItem>
                )}

                {(canBookSerial || canCreateBill) && (canEdit || canDelete) && (
                    <DropdownMenuSeparator />
                )}

                {canEdit && (
                    <DropdownMenuItem onSelect={() => onEdit(patient)}>
                        <Pencil className="mr-2 size-4" />
                        {t('Edit')}
                    </DropdownMenuItem>
                )}

                {canDelete && (
                    <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            variant="destructive"
                            onSelect={() => onDelete(patient)}
                        >
                            <Trash2 className="mr-2 size-4" />
                            {t('Delete')}
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
