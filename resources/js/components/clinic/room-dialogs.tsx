import { type FormEvent, useMemo } from 'react';
import { Combobox, type ComboboxOption } from '@/components/app/combobox';
import { DoctorCombobox } from '@/components/clinic/doctor-combobox';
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
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { useZodForm } from '@/hooks/use-zod-form';
import {
    fromDateTimeLocalValue,
    nowDateTimeLocalValue,
    toDateTimeLocalValue,
} from '@/lib/datetime';
import {
    bedFormSchema,
    roomBlockFormSchema,
    roomBookingFormSchema,
    roomFormSchema,
    roomTypeFormSchema,
} from '@/lib/schemas/room';
import { store as storeBed, update as updateBed } from '@/routes/beds';
import {
    store as storeBlock,
    update as updateBlock,
} from '@/routes/room-blocks';
import {
    store as storeBooking,
    update as updateBooking,
} from '@/routes/room-bookings';
import { store as storeType, update as updateType } from '@/routes/room-types';
import { store as storeRoom, update as updateRoom } from '@/routes/rooms';
import type {
    Bed,
    BedStatus,
    Doctor,
    Patient,
    Room,
    RoomBlock,
    RoomBooking,
    RoomBookingStatus,
    RoomStatus,
    RoomType,
    SelectOption,
} from '@/types';

export function RoomTypeFormDialog({
    open,
    onOpenChange,
    roomType,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    roomType?: RoomType;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {roomType ? t('Edit room type') : t('New room type')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Define room categories such as Private Ward, ICU or Cabin.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <RoomTypeFormContent
                        key={roomType?.id ?? 'create'}
                        roomType={roomType}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function RoomTypeFormContent({
    roomType,
    onClose,
}: {
    roomType?: RoomType;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { form, errors, validate, setField } = useZodForm(
        {
            name: roomType?.name ?? '',
            description: roomType?.description ?? '',
        },
        roomTypeFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose };
        if (roomType) {
            form.patch(updateType.url(roomType.id), options);
        } else {
            form.post(storeType.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="rt-name">{t('Name')}</Label>
                <Input
                    id="rt-name"
                    value={form.data.name}
                    onChange={(event) => setField('name', event.target.value)}
                    autoFocus
                />
                <InputError message={errors.name} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="rt-desc">{t('Description')}</Label>
                <Textarea
                    id="rt-desc"
                    value={form.data.description}
                    onChange={(event) =>
                        setField('description', event.target.value)
                    }
                    rows={3}
                />
                <InputError message={errors.description} />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {roomType ? t('Save changes') : t('Create room type')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function RoomFormDialog({
    open,
    onOpenChange,
    roomTypes,
    statuses,
    room,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    roomTypes: RoomType[];
    statuses: SelectOption[];
    room?: Room;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {room ? t('Edit room') : t('New room')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Configure room number, type, daily charge and status.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <RoomFormContent
                        key={room?.id ?? 'create'}
                        roomTypes={roomTypes}
                        statuses={statuses}
                        room={room}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function RoomFormContent({
    roomTypes,
    statuses,
    room,
    onClose,
}: {
    roomTypes: RoomType[];
    statuses: SelectOption[];
    room?: Room;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { form, errors, validate, setField } = useZodForm(
        {
            room_type_id: room ? String(room.room_type_id) : '',
            room_no: room?.room_no ?? '',
            daily_charge: room ? String(room.daily_charge) : '0.00',
            status: (room?.status ?? 'available') as RoomStatus,
        },
        roomFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose };
        if (room) {
            form.patch(updateRoom.url(room.id), options);
        } else {
            form.post(storeRoom.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="room-type">{t('Room type')}</Label>
                <Select
                    value={form.data.room_type_id}
                    onValueChange={(value) => setField('room_type_id', value)}
                >
                    <SelectTrigger id="room-type">
                        <SelectValue placeholder={t('Select room type')} />
                    </SelectTrigger>
                    <SelectContent>
                        {roomTypes.map((type) => (
                            <SelectItem key={type.id} value={String(type.id)}>
                                {type.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.room_type_id} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="room-no">{t('Room no.')}</Label>
                    <Input
                        id="room-no"
                        value={form.data.room_no}
                        onChange={(event) =>
                            setField('room_no', event.target.value)
                        }
                        placeholder="101"
                    />
                    <InputError message={errors.room_no} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="room-charge">{t('Daily charge')}</Label>
                    <Input
                        id="room-charge"
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.data.daily_charge}
                        onChange={(event) =>
                            setField('daily_charge', event.target.value)
                        }
                    />
                    <InputError message={errors.daily_charge} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="room-status">{t('Status')}</Label>
                <Select
                    value={form.data.status}
                    onValueChange={(value) =>
                        setField('status', value as RoomStatus)
                    }
                >
                    <SelectTrigger id="room-status">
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
                    {room ? t('Save changes') : t('Create room')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function BedFormDialog({
    open,
    onOpenChange,
    rooms,
    statuses,
    bed,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    rooms: Room[];
    statuses: SelectOption[];
    bed?: Bed;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {bed ? t('Edit bed') : t('New bed')}
                    </DialogTitle>
                    <DialogDescription>
                        {t('Assign a bed to a room with its daily charge.')}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <BedFormContent
                        key={bed?.id ?? 'create'}
                        rooms={rooms}
                        statuses={statuses}
                        bed={bed}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function BedFormContent({
    rooms,
    statuses,
    bed,
    onClose,
}: {
    rooms: Room[];
    statuses: SelectOption[];
    bed?: Bed;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { form, errors, validate, setField } = useZodForm(
        {
            room_id: bed ? String(bed.room_id) : '',
            bed_no: bed?.bed_no ?? '',
            daily_charge: bed ? String(bed.daily_charge) : '0.00',
            status: (bed?.status ?? 'available') as BedStatus,
        },
        bedFormSchema,
        t,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        const options = { onSuccess: onClose };
        if (bed) {
            form.patch(updateBed.url(bed.id), options);
        } else {
            form.post(storeBed.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="bed-room">{t('Room')}</Label>
                <Select
                    value={form.data.room_id}
                    onValueChange={(value) => {
                        setField('room_id', value);
                        const room = rooms.find((r) => String(r.id) === value);
                        if (room && !bed) {
                            setField('daily_charge', String(room.daily_charge));
                        }
                    }}
                >
                    <SelectTrigger id="bed-room">
                        <SelectValue placeholder={t('Select room')} />
                    </SelectTrigger>
                    <SelectContent>
                        {rooms.map((room) => (
                            <SelectItem key={room.id} value={String(room.id)}>
                                {room.room_no}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.room_id} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="bed-no">{t('Bed no.')}</Label>
                    <Input
                        id="bed-no"
                        value={form.data.bed_no}
                        onChange={(event) =>
                            setField('bed_no', event.target.value)
                        }
                        placeholder="B-1"
                    />
                    <InputError message={errors.bed_no} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="bed-charge">{t('Daily charge')}</Label>
                    <Input
                        id="bed-charge"
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.data.daily_charge}
                        onChange={(event) =>
                            setField('daily_charge', event.target.value)
                        }
                    />
                    <InputError message={errors.daily_charge} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="bed-status">{t('Status')}</Label>
                <Select
                    value={form.data.status}
                    onValueChange={(value) =>
                        setField('status', value as BedStatus)
                    }
                >
                    <SelectTrigger id="bed-status">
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
                    {bed ? t('Save changes') : t('Create bed')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function RoomBlockFormDialog({
    open,
    onOpenChange,
    rooms,
    beds,
    block,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    rooms: Room[];
    beds: Bed[];
    block?: RoomBlock;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {block ? t('Edit room block') : t('Block room / bed')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Prevent overlapping bookings during maintenance or cleaning windows.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <RoomBlockFormContent
                        key={block?.id ?? 'create'}
                        rooms={rooms}
                        beds={beds}
                        block={block}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function RoomBlockFormContent({
    rooms,
    beds,
    block,
    onClose,
}: {
    rooms: Room[];
    beds: Bed[];
    block?: RoomBlock;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { form, errors, validate, setField } = useZodForm(
        {
            room_id: block ? String(block.room_id) : '',
            bed_id: block?.bed_id ? String(block.bed_id) : '',
            starts_at: block
                ? toDateTimeLocalValue(block.starts_at)
                : nowDateTimeLocalValue(),
            ends_at: block ? toDateTimeLocalValue(block.ends_at) : '',
            reason: block?.reason ?? '',
        },
        roomBlockFormSchema,
        t,
    );

    const roomBeds = beds.filter(
        (b) => !form.data.room_id || String(b.room_id) === form.data.room_id,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        form.transform((data) => ({
            ...data,
            starts_at: fromDateTimeLocalValue(data.starts_at),
            ends_at: fromDateTimeLocalValue(data.ends_at),
        }));
        const options = { onSuccess: onClose };
        if (block) {
            form.patch(updateBlock.url(block.id), options);
        } else {
            form.post(storeBlock.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="blk-room">{t('Room')}</Label>
                    <Select
                        value={form.data.room_id}
                        onValueChange={(value) => {
                            setField('room_id', value);
                            setField('bed_id', '');
                        }}
                    >
                        <SelectTrigger id="blk-room">
                            <SelectValue placeholder={t('Select room')} />
                        </SelectTrigger>
                        <SelectContent>
                            {rooms.map((room) => (
                                <SelectItem
                                    key={room.id}
                                    value={String(room.id)}
                                >
                                    {room.room_no}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.room_id} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="blk-bed">{t('Bed (optional)')}</Label>
                    <Select
                        value={form.data.bed_id || 'entire'}
                        onValueChange={(value) =>
                            setField('bed_id', value === 'entire' ? '' : value)
                        }
                    >
                        <SelectTrigger id="blk-bed">
                            <SelectValue placeholder={t('Entire room')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="entire">
                                {t('Entire room')}
                            </SelectItem>
                            {roomBeds.map((bed) => (
                                <SelectItem key={bed.id} value={String(bed.id)}>
                                    {bed.bed_no}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.bed_id} />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="blk-starts">{t('Starts at')}</Label>
                    <Input
                        id="blk-starts"
                        type="datetime-local"
                        value={form.data.starts_at}
                        onChange={(event) =>
                            setField('starts_at', event.target.value)
                        }
                    />
                    <InputError message={errors.starts_at} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="blk-ends">{t('Ends at')}</Label>
                    <Input
                        id="blk-ends"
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
                <Label htmlFor="blk-reason">{t('Reason')}</Label>
                <Textarea
                    id="blk-reason"
                    value={form.data.reason}
                    onChange={(event) => setField('reason', event.target.value)}
                    rows={2}
                />
                <InputError message={errors.reason} />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {block ? t('Save changes') : t('Create block')}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function RoomBookingFormDialog({
    open,
    onOpenChange,
    statuses,
    patients,
    rooms,
    beds,
    doctors,
    booking,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    statuses: SelectOption[];
    patients: Patient[];
    rooms: Room[];
    beds: Bed[];
    doctors: Doctor[];
    booking?: RoomBooking;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {booking
                            ? t('Edit room booking')
                            : t('New room booking')}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            'Reserve a room or bed with automatic overlap & block validation.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <RoomBookingFormContent
                        key={booking?.id ?? 'create'}
                        statuses={statuses}
                        patients={patients}
                        rooms={rooms}
                        beds={beds}
                        doctors={doctors}
                        booking={booking}
                        onClose={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function RoomBookingFormContent({
    statuses,
    patients,
    rooms,
    beds,
    doctors,
    booking,
    onClose,
}: {
    statuses: SelectOption[];
    patients: Patient[];
    rooms: Room[];
    beds: Bed[];
    doctors: Doctor[];
    booking?: RoomBooking;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const patientOptions = useMemo<ComboboxOption[]>(
        () =>
            patients.map((patient) => ({
                value: String(patient.id),
                label: `${patient.name} (${patient.patient_no})`,
                description: patient.phone ?? undefined,
            })),
        [patients],
    );

    const { form, errors, validate, setField } = useZodForm(
        {
            patient_id: booking ? String(booking.patient_id) : '',
            room_id: booking ? String(booking.room_id) : '',
            bed_id: booking?.bed_id ? String(booking.bed_id) : '',
            doctor_id: booking?.doctor_id ? String(booking.doctor_id) : '',
            starts_at: booking
                ? toDateTimeLocalValue(booking.starts_at)
                : nowDateTimeLocalValue(),
            ends_at: booking ? toDateTimeLocalValue(booking.ends_at) : '',
            daily_charge: booking ? String(booking.daily_charge) : '',
            status: (booking?.status ?? 'reserved') as RoomBookingStatus,
        },
        roomBookingFormSchema,
        t,
    );

    const roomBeds = beds.filter(
        (b) => !form.data.room_id || String(b.room_id) === form.data.room_id,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (!validate()) {
            return;
        }
        form.transform((data) => ({
            ...data,
            starts_at: fromDateTimeLocalValue(data.starts_at),
            ends_at: fromDateTimeLocalValue(data.ends_at),
        }));
        const options = { onSuccess: onClose };
        if (booking) {
            form.patch(updateBooking.url(booking.id), options);
        } else {
            form.post(storeBooking.url(), options);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid min-w-0 gap-2">
                    <Label htmlFor="rb-patient">{t('Patient')}</Label>
                    <Combobox
                        id="rb-patient"
                        options={patientOptions}
                        value={form.data.patient_id}
                        onValueChange={(value) => setField('patient_id', value)}
                        placeholder={t('Select patient…')}
                        searchPlaceholder={t('Search patient…')}
                        emptyMessage={t('No patients found.')}
                        modal
                    />
                    <InputError message={errors.patient_id} />
                </div>

                <div className="grid min-w-0 gap-2">
                    <Label htmlFor="rb-doctor">
                        {t('Attending doctor (optional)')}
                    </Label>
                    <DoctorCombobox
                        id="rb-doctor"
                        doctors={doctors}
                        value={form.data.doctor_id}
                        onValueChange={(value) =>
                            setField('doctor_id', value === 'all' ? '' : value)
                        }
                        allowAll
                        allLabel={t('Unassigned')}
                        allValue=""
                        showFee={false}
                        modal
                    />
                    <InputError message={errors.doctor_id} />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="rb-room">{t('Room')}</Label>
                    <Select
                        value={form.data.room_id}
                        onValueChange={(value) => {
                            setField('room_id', value);
                            setField('bed_id', '');
                            const room = rooms.find(
                                (r) => String(r.id) === value,
                            );
                            if (room && !booking) {
                                setField(
                                    'daily_charge',
                                    String(room.daily_charge),
                                );
                            }
                        }}
                    >
                        <SelectTrigger id="rb-room">
                            <SelectValue placeholder={t('Select room')} />
                        </SelectTrigger>
                        <SelectContent>
                            {rooms.map((room) => (
                                <SelectItem
                                    key={room.id}
                                    value={String(room.id)}
                                >
                                    {room.room_no}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.room_id} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="rb-bed">{t('Bed (optional)')}</Label>
                    <Select
                        value={form.data.bed_id || 'none'}
                        onValueChange={(value) => {
                            const nextBed = value === 'none' ? '' : value;
                            setField('bed_id', nextBed);
                            const bed = beds.find(
                                (b) => String(b.id) === nextBed,
                            );
                            if (bed && !booking) {
                                setField(
                                    'daily_charge',
                                    String(bed.daily_charge),
                                );
                            }
                        }}
                    >
                        <SelectTrigger id="rb-bed">
                            <SelectValue placeholder={t('Whole room')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">
                                {t('Whole room')}
                            </SelectItem>
                            {roomBeds.map((bed) => (
                                <SelectItem key={bed.id} value={String(bed.id)}>
                                    {bed.bed_no}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.bed_id} />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="rb-starts">{t('Starts at')}</Label>
                    <Input
                        id="rb-starts"
                        type="datetime-local"
                        value={form.data.starts_at}
                        onChange={(event) =>
                            setField('starts_at', event.target.value)
                        }
                    />
                    <InputError message={errors.starts_at} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="rb-ends">{t('Ends at')}</Label>
                    <Input
                        id="rb-ends"
                        type="datetime-local"
                        value={form.data.ends_at}
                        onChange={(event) =>
                            setField('ends_at', event.target.value)
                        }
                    />
                    <InputError message={errors.ends_at} />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="rb-charge">{t('Daily charge')}</Label>
                    <Input
                        id="rb-charge"
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.data.daily_charge}
                        onChange={(event) =>
                            setField('daily_charge', event.target.value)
                        }
                        placeholder={t('Auto from room / bed')}
                    />
                    <InputError message={errors.daily_charge} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="rb-status">{t('Status')}</Label>
                    <Select
                        value={form.data.status}
                        onValueChange={(value) =>
                            setField('status', value as RoomBookingStatus)
                        }
                    >
                        <SelectTrigger id="rb-status">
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

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    {t('Cancel')}
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner className="mr-2" />}
                    {booking ? t('Save changes') : t('Create booking')}
                </Button>
            </DialogFooter>
        </form>
    );
}
