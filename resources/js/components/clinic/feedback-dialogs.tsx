import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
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
import { Textarea } from '@/components/ui/textarea';
import { useCan } from '@/hooks/use-can';
import { useTranslation } from '@/hooks/use-translation';
import { useZodForm } from '@/hooks/use-zod-form';
import { formatDateTime } from '@/lib/format';
import {
    complaintFormSchema,
    doctorReviewFormSchema,
    feedbackFormSchema,
} from '@/lib/schemas/feedback';
import {
    store as storeComplaint,
    update as updateComplaint,
} from '@/routes/complaints';
import {
    store as storeDoctorReview,
    update as updateDoctorReview,
} from '@/routes/doctor-reviews';
import {
    store as storeFeedback,
    update as updateFeedback,
} from '@/routes/feedback';
import type {
    Appointment,
    Complaint,
    ComplaintStatus,
    DoctorReview,
    DoctorReviewStatus,
    Feedback,
    Patient,
    SelectOption,
} from '@/types';

const RATING_OPTIONS = ['5', '4', '3', '2', '1'];

function appointmentSummary(appt: Appointment): string {
    const patient = appt.patient?.name ?? `#${appt.patient_id}`;
    const doctor = appt.doctor?.user?.name ?? `#${appt.doctor_id}`;

    return `#${appt.id} · ${patient} — ${doctor} (${formatDateTime(appt.requested_at)})`;
}

export function FeedbackFormDialog({
    open,
    onOpenChange,
    patients,
    feedback,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    patients: Patient[];
    feedback?: Feedback;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {feedback ? t('Edit feedback') : t('Record feedback')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Capture overall clinic rating and patient comments.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <FeedbackFormContent
                        key={feedback?.id ?? 'create'}
                        patients={patients}
                        feedback={feedback}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function FeedbackFormContent({
    patients,
    feedback,
    onClose,
}: {
    patients: Patient[];
    feedback?: Feedback;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const can = useCan();
    const canReview = can('feedback.review');
    const defaultPatientId =
        feedback !== undefined
            ? String(feedback.patient_id)
            : patients.length === 1
              ? String(patients[0].id)
              : '';

    const { form, errors, validate, setField } = useZodForm(
        {
            patient_id: defaultPatientId,
            rating: feedback ? String(feedback.rating) : '5',
            comment: feedback?.comment ?? '',
            mark_reviewed: Boolean(feedback?.reviewed_at),
        },
        feedbackFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose };
        if (feedback) {
            form.patch(updateFeedback.url(feedback.id), options);
        } else {
            form.post(storeFeedback.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid min-w-0 gap-2">
                    <Label htmlFor="fb-patient">{t('Patient')}</Label>
                    <Select
                        value={form.data.patient_id}
                        onValueChange={(value) => setField('patient_id', value)}
                        disabled={
                            patients.length === 1 && !can('feedback.view.all')
                        }
                    >
                        <SelectTrigger
                            id="fb-patient"
                            className="w-full min-w-0 [&>span]:truncate"
                        >
                            <SelectValue placeholder={t('Select patient')} />
                        </SelectTrigger>
                        <SelectContent>
                            {patients.map((patient) => (
                                <SelectItem
                                    key={patient.id}
                                    value={String(patient.id)}
                                >
                                    {patient.name} ({patient.patient_no})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.patient_id} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="fb-rating">{t('Rating')}</Label>
                    <Select
                        value={form.data.rating}
                        onValueChange={(value) => setField('rating', value)}
                    >
                        <SelectTrigger id="fb-rating" className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {RATING_OPTIONS.map((value) => (
                                <SelectItem key={value} value={value}>
                                    {value} / 5 ★
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.rating} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="fb-comment">{t('Comment')}</Label>
                <Textarea
                    id="fb-comment"
                    value={form.data.comment}
                    onChange={(event) =>
                        setField('comment', event.target.value)
                    }
                    placeholder={t('Share your experience with our clinic…')}
                    rows={3}
                />
                <InputError message={errors.comment} />
            </div>

            {canReview ? (
                <div className="flex items-center gap-2">
                    <Checkbox
                        id="fb-reviewed"
                        checked={form.data.mark_reviewed}
                        onCheckedChange={(checked) =>
                            setField('mark_reviewed', checked === true)
                        }
                    />
                    <Label htmlFor="fb-reviewed">{t('Mark as reviewed')}</Label>
                </div>
            ) : null}

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {feedback ? t('Save changes') : t('Save feedback')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function DoctorReviewFormDialog({
    open,
    onOpenChange,
    appointments,
    statuses,
    review,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    appointments: Appointment[];
    statuses: SelectOption[];
    review?: DoctorReview;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {review
                            ? t('Edit doctor review')
                            : t('New doctor review')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Submit or moderate a doctor review tied to a visit appointment.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <DoctorReviewFormContent
                        key={review?.id ?? 'create'}
                        appointments={appointments}
                        statuses={statuses}
                        review={review}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function DoctorReviewFormContent({
    appointments,
    statuses,
    review,
    onClose,
}: {
    appointments: Appointment[];
    statuses: SelectOption[];
    review?: DoctorReview;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const can = useCan();
    const canModerate = can('doctor-review.update');
    const defaultAppointmentId =
        review !== undefined
            ? String(review.appointment_id)
            : appointments.length === 1
              ? String(appointments[0].id)
              : '';

    const { form, errors, validate, setField } = useZodForm(
        {
            appointment_id: defaultAppointmentId,
            rating: review ? String(review.rating) : '5',
            comment: review?.comment ?? '',
            status: (review?.status ?? 'pending') as DoctorReviewStatus,
        },
        doctorReviewFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose };
        if (review) {
            form.patch(updateDoctorReview.url(review.id), options);
        } else {
            form.post(storeDoctorReview.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid min-w-0 gap-2">
                <Label htmlFor="dr-appt">{t('Appointment')}</Label>
                <Select
                    value={form.data.appointment_id}
                    onValueChange={(value) => setField('appointment_id', value)}
                >
                    <SelectTrigger
                        id="dr-appt"
                        className="w-full min-w-0 [&>span]:truncate"
                    >
                        <SelectValue placeholder={t('Select appointment')} />
                    </SelectTrigger>
                    <SelectContent>
                        {appointments.map((appt) => (
                            <SelectItem key={appt.id} value={String(appt.id)}>
                                {appointmentSummary(appt)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.appointment_id} />
            </div>

            <div
                className={
                    canModerate ? 'grid gap-4 sm:grid-cols-2' : 'grid gap-4'
                }
            >
                <div className="grid gap-2">
                    <Label htmlFor="dr-rating">{t('Rating')}</Label>
                    <Select
                        value={form.data.rating}
                        onValueChange={(value) => setField('rating', value)}
                    >
                        <SelectTrigger id="dr-rating" className="w-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {RATING_OPTIONS.map((value) => (
                                <SelectItem key={value} value={value}>
                                    {value} / 5 ★
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.rating} />
                </div>

                {canModerate ? (
                    <div className="grid gap-2">
                        <Label htmlFor="dr-status">
                            {t('Moderation status')}
                        </Label>
                        <Select
                            value={form.data.status}
                            onValueChange={(value) =>
                                setField('status', value as DoctorReviewStatus)
                            }
                        >
                            <SelectTrigger id="dr-status" className="w-full">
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
                ) : null}
            </div>

            <div className="grid gap-2">
                <Label htmlFor="dr-comment">{t('Comment')}</Label>
                <Textarea
                    id="dr-comment"
                    value={form.data.comment}
                    onChange={(event) =>
                        setField('comment', event.target.value)
                    }
                    placeholder={t('Share your experience with the doctor…')}
                    rows={3}
                />
                <InputError message={errors.comment} />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {review ? t('Save changes') : t('Submit review')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function ComplaintFormDialog({
    open,
    onOpenChange,
    appointments,
    statuses,
    complaint,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    appointments: Appointment[];
    statuses: SelectOption[];
    complaint?: Complaint;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {complaint ? t('Handle complaint') : t('Log complaint')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Track and resolve patient service complaints with an official response.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <ComplaintFormContent
                        key={complaint?.id ?? 'create'}
                        appointments={appointments}
                        statuses={statuses}
                        complaint={complaint}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function ComplaintFormContent({
    appointments,
    statuses,
    complaint,
    onClose,
}: {
    appointments: Appointment[];
    statuses: SelectOption[];
    complaint?: Complaint;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const can = useCan();
    const canResolve = can('complaint.update');
    const defaultAppointmentId =
        complaint !== undefined
            ? String(complaint.appointment_id)
            : appointments.length === 1
              ? String(appointments[0].id)
              : '';

    const { form, errors, validate, setField } = useZodForm(
        {
            appointment_id: defaultAppointmentId,
            message: complaint?.message ?? '',
            status: (complaint?.status ?? 'open') as ComplaintStatus,
            response: complaint?.response ?? '',
        },
        complaintFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose };
        if (complaint) {
            form.patch(updateComplaint.url(complaint.id), options);
        } else {
            form.post(storeComplaint.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid min-w-0 gap-2">
                <Label htmlFor="cmp-appt">{t('Appointment')}</Label>
                <Select
                    value={form.data.appointment_id}
                    onValueChange={(value) => setField('appointment_id', value)}
                >
                    <SelectTrigger
                        id="cmp-appt"
                        className="w-full min-w-0 [&>span]:truncate"
                    >
                        <SelectValue placeholder={t('Select appointment')} />
                    </SelectTrigger>
                    <SelectContent>
                        {appointments.map((appt) => (
                            <SelectItem key={appt.id} value={String(appt.id)}>
                                {appointmentSummary(appt)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.appointment_id} />
            </div>

            {canResolve ? (
                <div className="grid min-w-0 gap-2">
                    <Label htmlFor="cmp-status">{t('Status')}</Label>
                    <Select
                        value={form.data.status}
                        onValueChange={(value) =>
                            setField('status', value as ComplaintStatus)
                        }
                    >
                        <SelectTrigger id="cmp-status" className="w-full">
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
            ) : null}

            <div className="grid gap-2">
                <Label htmlFor="cmp-msg">{t('Complaint details')}</Label>
                <Textarea
                    id="cmp-msg"
                    value={form.data.message}
                    onChange={(event) =>
                        setField('message', event.target.value)
                    }
                    placeholder={t('Describe your concern or issue…')}
                    rows={3}
                />
                <InputError message={errors.message} />
            </div>

            {canResolve ? (
                <div className="grid gap-2">
                    <Label htmlFor="cmp-response">
                        {t('Resolution response')}
                    </Label>
                    <Textarea
                        id="cmp-response"
                        value={form.data.response}
                        onChange={(event) =>
                            setField('response', event.target.value)
                        }
                        rows={3}
                        placeholder={t('Action taken or note to patient…')}
                    />
                    <InputError message={errors.response} />
                </div>
            ) : null}

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {complaint ? t('Save resolution') : t('Submit complaint')}
                </Button>
            </DialogFooter>
        </form>
    );
}
