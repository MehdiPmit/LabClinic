import { PatientForm } from '@/components/patient/patient-form';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import type { Patient, User } from '@/types';

type Option = {
    value: string;
    label: string;
};

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    bloodGroups: Option[];
    users: User[];
    patient?: Patient;
    suggestedPatientNo?: string;
    potentialMatches?: Patient[];
};

export function PatientFormDialog({
    open,
    onOpenChange,
    bloodGroups,
    users,
    patient,
    suggestedPatientNo,
    potentialMatches = [],
}: Props) {
    const isEditing = Boolean(patient);
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>
                        {isEditing ? t('Edit patient') : t('New patient')}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? t("Update this patient's demographics and notes.")
                            : t(
                                  'Quickly register a patient record with auto-generated code and duplicate detection.',
                              )}
                    </DialogDescription>
                </DialogHeader>

                {open && (
                    <PatientForm
                        key={patient?.id ?? 'create'}
                        bloodGroups={bloodGroups}
                        users={users}
                        patient={patient}
                        suggestedPatientNo={suggestedPatientNo}
                        potentialMatches={potentialMatches}
                        onCancel={() => onOpenChange(false)}
                        onSuccess={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}
