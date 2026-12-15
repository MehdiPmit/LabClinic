import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    CalendarRange,
    ClipboardList,
    MoreHorizontal,
    Pencil,
    Plus,
    Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { PageHeader } from '@/components/app/page-header';
import { RoomBookingWorkspaceSheet } from '@/components/clinic/room-booking-workspace';
import { RoomBookingFormDialog } from '@/components/clinic/room-dialogs';
import { ClinicStatusBadge } from '@/components/clinic/status-badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useCan } from '@/hooks/use-can';
import {
    useDataTableFilters,
    type TableFilters,
} from '@/hooks/use-data-table-filters';
import { useTranslation } from '@/hooks/use-translation';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { destroy, index } from '@/routes/room-bookings';
import { index as roomsIndex } from '@/routes/rooms';
import type {
    Bed,
    ClinicService,
    Doctor,
    Medicine,
    Paginated,
    Patient,
    Room,
    RoomBooking,
    SelectOption,
} from '@/types';

type Filters = {
    search?: string | null;
    patient_id?: string | number | null;
    room_id?: string | number | null;
    status?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    bookings: Paginated<RoomBooking>;
    filters: Filters;
    statuses: SelectOption[];
    paymentMethods: SelectOption[];
    activeBookingId?: number | null;
    patients: Patient[];
    rooms: Room[];
    beds: Bed[];
    doctors: Doctor[];
    medicines: Medicine[];
    services: ClinicService[];
};

export default function RoomBookingsIndex({
    bookings,
    filters,
    statuses,
    paymentMethods,
    activeBookingId = null,
    patients,
    rooms,
    beds,
    doctors,
    medicines,
    services,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<RoomBooking | undefined>(undefined);
    const [pendingDelete, setPendingDelete] = useState<RoomBooking | null>(
        null,
    );
    const [workspaceBookingId, setWorkspaceBookingId] = useState<number | null>(
        activeBookingId,
    );

    const workspaceBooking = useMemo(
        () =>
            bookings.data.find((item) => item.id === workspaceBookingId) ??
            null,
        [bookings.data, workspaceBookingId],
    );

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const columns: ColumnDef<RoomBooking>[] = [
        {
            id: 'patient',
            header: () => t('Patient'),
            cell: ({ row }) =>
                row.original.patient?.name ?? `#${row.original.patient_id}`,
        },
        {
            id: 'room',
            header: () => t('Room / Bed'),
            cell: ({ row }) => (
                <span>
                    {row.original.room?.room_no ?? `#${row.original.room_id}`}
                    {row.original.bed ? ` / ${row.original.bed.bed_no}` : ''}
                </span>
            ),
        },
        {
            id: 'doctor',
            header: () => t('Doctor'),
            cell: ({ row }) =>
                row.original.doctor?.user?.name ?? (
                    <span className="text-xs text-muted-foreground">
                        {t('Unassigned')}
                    </span>
                ),
        },
        {
            accessorKey: 'starts_at',
            header: () => t('Period'),
            cell: ({ row }) => (
                <div className="text-sm">
                    <p>{formatDateTime(row.original.starts_at)}</p>
                    <p className="text-xs text-muted-foreground">
                        → {formatDateTime(row.original.ends_at)}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'daily_charge',
            header: () => t('Daily charge'),
            cell: ({ row }) => formatCurrency(row.original.daily_charge),
        },
        {
            accessorKey: 'status',
            header: () => t('Status'),
            cell: ({ row }) => (
                <ClinicStatusBadge
                    status={row.original.status}
                    label={row.original.status_label}
                />
            ),
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) => {
                const canUpdate = can('room-booking.update');
                const canDelete = can('room-booking.delete');
                if (!canUpdate && !canDelete) {
                    return null;
                }

                return (
                    <div
                        className="flex justify-end gap-1"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                setWorkspaceBookingId(row.original.id)
                            }
                        >
                            <ClipboardList className="mr-1.5 size-3.5" />
                            {t('Manage')}
                        </Button>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={t('Actions')}
                                >
                                    <MoreHorizontal className="size-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                {canUpdate && (
                                    <DropdownMenuItem
                                        onSelect={() => {
                                            setEditing(row.original);
                                            setFormOpen(true);
                                        }}
                                    >
                                        <Pencil className="mr-2 size-4" />
                                        {t('Edit')}
                                    </DropdownMenuItem>
                                )}
                                {canDelete && !row.original.bill_id && (
                                    <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            variant="destructive"
                                            onSelect={() =>
                                                setPendingDelete(row.original)
                                            }
                                        >
                                            <Trash2 className="mr-2 size-4" />
                                            {t('Delete')}
                                        </DropdownMenuItem>
                                    </>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                );
            },
        },
    ];

    const confirmDelete = () => {
        if (!pendingDelete) {
            return;
        }
        router.delete(destroy.url(pendingDelete.id), {
            preserveScroll: true,
            onFinish: () => setPendingDelete(null),
        });
    };

    return (
        <>
            <Head title={t('Room Bookings')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Room Bookings')}
                    description={t(
                        'Reserve inpatient rooms and beds with check-in/out tracking.',
                    )}
                    actions={
                        can('room-booking.create') ? (
                            <Button
                                onClick={() => {
                                    setEditing(undefined);
                                    setFormOpen(true);
                                }}
                            >
                                <Plus />
                                {t('New room booking')}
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
                    searchPlaceholder={t('Search patient or room…')}
                >
                    <Select
                        value={status}
                        onValueChange={(value) => {
                            setStatus(value);
                            apply(
                                {
                                    status: value === 'all' ? undefined : value,
                                    page: 1,
                                },
                                true,
                            );
                        }}
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder={t('All statuses')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('All statuses')}
                            </SelectItem>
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

                    <DataTablePerPage
                        value={bookings.meta.per_page}
                        disabled={isLoading}
                        onChange={(perPage) =>
                            apply({ per_page: perPage, page: 1 }, true)
                        }
                    />
                </DataTableToolbar>

                <div className="space-y-4">
                    <DataTable
                        columns={columns}
                        data={bookings.data}
                        isLoading={isLoading}
                        onRowClick={(booking) =>
                            setWorkspaceBookingId(booking.id)
                        }
                        emptyState={{
                            icon: CalendarRange,
                            title: t('No room bookings found'),
                            description: t(
                                'Reserve a room or bed for an admitted patient.',
                            ),
                        }}
                    />

                    <DataTablePagination
                        meta={bookings.meta}
                        disabled={isLoading}
                        onPageChange={(page) => apply({ page }, true)}
                    />
                </div>
            </div>

            <RoomBookingFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                statuses={statuses}
                patients={patients}
                rooms={rooms}
                beds={beds}
                doctors={doctors}
                booking={editing}
            />

            <RoomBookingWorkspaceSheet
                booking={workspaceBooking}
                onOpenChange={(open) => {
                    if (!open) {
                        setWorkspaceBookingId(null);
                    }
                }}
                medicines={medicines}
                services={services}
                paymentMethods={paymentMethods}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete room booking?')}
                description={t('This room reservation will be removed.')}
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />
        </>
    );
}

RoomBookingsIndex.layout = {
    breadcrumbs: [
        { title: 'Rooms & Beds', href: roomsIndex() },
        { title: 'Room Bookings', href: index() },
    ],
};
