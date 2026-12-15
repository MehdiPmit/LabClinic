import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
import { patientMatchReviewFormSchema } from '@/lib/schemas/patient';
import { store } from '@/routes/patient-match-reviews';
import type { Patient, PatientMatchDecision } from '@/types';

type DecisionOption = {
    value: PatientMatchDecision;
    label: string;
};

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    patient: Patient | null;
    candidates: Patient[];
    decisions: DecisionOption[];
    initialCandidateId?: number;
};

function MatchReviewForm({
    patient,
    candidates,
    decisions,
    initialCandidateId,
    onCancel,
    onSuccess,
}: {
    patient: Patient;
    candidates: Patient[];
    decisions: DecisionOption[];
    initialCandidateId?: number;
    onCancel: () => void;
    onSuccess: () => void;
}) {
    const { t } = useTranslation();
    const availableCandidates = candidates.filter(
        (candidate) => candidate.id !== patient.id,
    );

    const { form, errors, validate, setField } = useZodForm(
        {
            patient_id: patient.id,
            candidate_id: initialCandidateId ?? availableCandidates[0]?.id ?? 0,
            decision: (decisions[0]?.value ??
                'different_person') as PatientMatchDecision,
        },
        patientMatchReviewFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (!validate()) {
            return;
        }

        form.post(store.url(), {
            preserveScroll: true,
            onSuccess,
        });
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="rounded-md border p-3 text-sm">
                <p className="font-medium">
                    {patient.name} ({patient.patient_no})
                </p>
                <p className="text-muted-foreground">{patient.phone}</p>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="match-candidate-id">
                    {t('Candidate patient')}
                </Label>
                <Select
                    value={
                        form.data.candidate_id
                            ? String(form.data.candidate_id)
                            : ''
                    }
                    onValueChange={(value) =>
                        setField('candidate_id', Number(value))
                    }
                >
                    <SelectTrigger id="match-candidate-id" className="w-full">
                        <SelectValue placeholder={t('Select candidate')} />
                    </SelectTrigger>
                    <SelectContent>
                        {availableCandidates.map((candidate) => (
                            <SelectItem
                                key={candidate.id}
                                value={String(candidate.id)}
                            >
                                {candidate.name} ({candidate.patient_no} ·{' '}
                                {candidate.phone})
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.candidate_id} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="match-decision">{t('Decision')}</Label>
                <Select
                    value={form.data.decision}
                    onValueChange={(value) =>
                        setField('decision', value as PatientMatchDecision)
                    }
                >
                    <SelectTrigger id="match-decision" className="w-full">
                        <SelectValue placeholder={t('Select decision')} />
                    </SelectTrigger>
                    <SelectContent>
                        {decisions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.decision} />
            </div>

            <div className="flex justify-end gap-3 pt-2">
                <Button
                    type="button"
                    variant="ghost"
                    onClick={onCancel}
                    disabled={form.processing}
                >
                    {t('Cancel')}
                </Button>
                <Button
                    type="submit"
                    disabled={
                        form.processing || availableCandidates.length === 0
                    }
                >
                    {form.processing && <Spinner />}
                    {t('Save decision')}
                </Button>
            </div>
        </form>
    );
}

export function PatientMatchReviewDialog({
    open,
    onOpenChange,
    patient,
    candidates,
    decisions,
    initialCandidateId,
}: Props) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t('Record match review')}</DialogTitle>
                    <DialogDescription>
                        {t(
                            'Confirm whether a candidate record represents the same patient or a different person.',
                        )}
                    </DialogDescription>
                </DialogHeader>

                {open && patient && (
                    <MatchReviewForm
                        key={`${patient.id}-${initialCandidateId ?? 'default'}`}
                        patient={patient}
                        candidates={candidates}
                        decisions={decisions}
                        initialCandidateId={initialCandidateId}
                        onCancel={() => onOpenChange(false)}
                        onSuccess={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}
