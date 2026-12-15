import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { BedDouble, CalendarRange, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { PageHeader } from '@/components/app/page-header';
import {
    BedFormDialog,
    RoomBlockFormDialog,
    RoomFormDialog,
    RoomTypeFormDialog,
} from '@/components/clinic/room-dialogs';
import { ClinicStatusBadge } from '@/components/clinic/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCan } from '@/hooks/use-can';
import {
    useDataTableFilters,
    type TableFilters,
} from '@/hooks/use-data-table-filters';
import { useTranslation } from '@/hooks/use-translation';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { destroy as destroyBed } from '@/routes/beds';
import { destroy as destroyBlock } from '@/routes/room-blocks';
import { index as bookingsIndex } from '@/routes/room-bookings';
import { destroy as destroyType } from '@/routes/room-types';
import { destroy as destroyRoom, index } from '@/routes/rooms';
import type {
    Bed,
    Paginated,
    Room,
    RoomBlock,
    RoomType,
    SelectOption,
} from '@/types';

type Filters = {
    search?: string | null;
    room_type_id?: string | number | null;
    status?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    rooms: Paginated<Room>;
    roomTypes: Paginated<RoomType>;
    beds: Paginated<Bed>;
    roomBlocks: Paginated<RoomBlock>;
    allRoomTypes: RoomType[];
    allRooms: Room[];
    allBeds: Bed[];
    filters: Filters;
    roomStatuses: SelectOption[];
    bedStatuses: SelectOption[];
};

export default function RoomsIndex({
    rooms,
    roomTypes,
    beds,
    roomBlocks,
    allRoomTypes,
    allRooms,
    allBeds,
    filters,
    roomStatuses,
    bedStatuses,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const canCreate = can('room.create');
    const canUpdate = can('room.update');
    const canDelete = can('room.delete');

    const [search, setSearch] = useState(filters.search ?? '');

    const [roomDialogOpen, setRoomDialogOpen] = useState(false);
    const [editingRoom, setEditingRoom] = useState<Room | undefined>(undefined);

    const [typeDialogOpen, setTypeDialogOpen] = useState(false);
    const [editingType, setEditingType] = useState<RoomType | undefined>(
        undefined,
    );

    const [bedDialogOpen, setBedDialogOpen] = useState(false);
    const [editingBed, setEditingBed] = useState<Bed | undefined>(undefined);

    const [blockDialogOpen, setBlockDialogOpen] = useState(false);
    const [editingBlock, setEditingBlock] = useState<RoomBlock | undefined>(
        undefined,
    );

    const [deleteTarget, setDeleteTarget] = useState<{
        type: 'room' | 'type' | 'bed' | 'block';
        id: number;
    } | null>(null);

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const roomColumns: ColumnDef<Room>[] = [
        {
            accessorKey: 'room_no',
            header: () => t('Room no.'),
            cell: ({ row }) => (
                <Badge variant="outline">{row.original.room_no}</Badge>
            ),
        },
        {
            id: 'room_type',
            header: () => t('Room type'),
            cell: ({ row }) => row.original.room_type?.name ?? '—',
        },
        {
            accessorKey: 'daily_charge',
            header: () => t('Daily charge'),
            cell: ({ row }) => formatCurrency(row.original.daily_charge),
        },
        {
            accessorKey: 'beds_count',
            header: () => t('Beds'),
            cell: ({ row }) => row.original.beds_count ?? 0,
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
            cell: ({ row }) => (
                <div className="flex justify-end gap-1">
                    {canUpdate && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                                setEditingRoom(row.original);
                                setRoomDialogOpen(true);
                            }}
                            aria-label={t('Edit')}
                        >
                            <Pencil className="size-4" />
                        </Button>
                    )}
                    {canDelete && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                setDeleteTarget({
                                    type: 'room',
                                    id: row.original.id,
                                })
                            }
                            aria-label={t('Delete')}
                        >
                            <Trash2 className="size-4 text-destructive" />
                        </Button>
                    )}
                </div>
            ),
        },
    ];

    const typeColumns: ColumnDef<RoomType>[] = [
        {
            accessorKey: 'name',
            header: () => t('Name'),
            cell: ({ row }) => (
                <span className="font-medium">{row.original.name}</span>
            ),
        },
        {
            accessorKey: 'description',
            header: () => t('Description'),
            cell: ({ row }) => row.original.description ?? '—',
        },
        {
            accessorKey: 'rooms_count',
            header: () => t('Rooms'),
            cell: ({ row }) => row.original.rooms_count ?? 0,
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) => (
                <div className="flex justify-end gap-1">
                    {canUpdate && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                                setEditingType(row.original);
                                setTypeDialogOpen(true);
                            }}
                            aria-label={t('Edit')}
                        >
                            <Pencil className="size-4" />
                        </Button>
                    )}
                    {canDelete && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                setDeleteTarget({
                                    type: 'type',
                                    id: row.original.id,
                                })
                            }
                            aria-label={t('Delete')}
                        >
                            <Trash2 className="size-4 text-destructive" />
                        </Button>
                    )}
                </div>
            ),
        },
    ];

    const bedColumns: ColumnDef<Bed>[] = [
        {
            accessorKey: 'bed_no',
            header: () => t('Bed no.'),
            cell: ({ row }) => (
                <Badge variant="outline">{row.original.bed_no}</Badge>
            ),
        },
        {
            id: 'room',
            header: () => t('Room'),
            cell: ({ row }) =>
                row.original.room?.room_no ?? `#${row.original.room_id}`,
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
            cell: ({ row }) => (
                <div className="flex justify-end gap-1">
                    {canUpdate && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                                setEditingBed(row.original);
                                setBedDialogOpen(true);
                            }}
                            aria-label={t('Edit')}
                        >
                            <Pencil className="size-4" />
                        </Button>
                    )}
                    {canDelete && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                setDeleteTarget({
                                    type: 'bed',
                                    id: row.original.id,
                                })
                            }
                            aria-label={t('Delete')}
                        >
                            <Trash2 className="size-4 text-destructive" />
                        </Button>
                    )}
                </div>
            ),
        },
    ];

    const blockColumns: ColumnDef<RoomBlock>[] = [
        {
            id: 'room',
            header: () => t('Room'),
            cell: ({ row }) =>
                row.original.room?.room_no ?? `#${row.original.room_id}`,
        },
        {
            id: 'bed',
            header: () => t('Bed'),
            cell: ({ row }) => row.original.bed?.bed_no ?? t('Entire room'),
        },
        {
            accessorKey: 'starts_at',
            header: () => t('Starts at'),
            cell: ({ row }) => formatDateTime(row.original.starts_at),
        },
        {
            accessorKey: 'ends_at',
            header: () => t('Ends at'),
            cell: ({ row }) => formatDateTime(row.original.ends_at),
        },
        {
            accessorKey: 'reason',
            header: () => t('Reason'),
            cell: ({ row }) => row.original.reason ?? '—',
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) => (
                <div className="flex justify-end gap-1">
                    {canUpdate && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                                setEditingBlock(row.original);
                                setBlockDialogOpen(true);
                            }}
                            aria-label={t('Edit')}
                        >
                            <Pencil className="size-4" />
                        </Button>
                    )}
                    {canDelete && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                                setDeleteTarget({
                                    type: 'block',
                                    id: row.original.id,
                                })
                            }
                            aria-label={t('Delete')}
                        >
                            <Trash2 className="size-4 text-destructive" />
                        </Button>
                    )}
                </div>
            ),
        },
    ];

    const confirmDelete = () => {
        if (!deleteTarget) {
            return;
        }
        const url =
            deleteTarget.type === 'room'
                ? destroyRoom.url(deleteTarget.id)
                : deleteTarget.type === 'type'
                  ? destroyType.url(deleteTarget.id)
                  : deleteTarget.type === 'bed'
                    ? destroyBed.url(deleteTarget.id)
                    : destroyBlock.url(deleteTarget.id);

        router.delete(url, {
            preserveScroll: true,
            onFinish: () => setDeleteTarget(null),
        });
    };

    return (
        <>
            <Head title={t('Rooms & Beds')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Rooms & Beds')}
                    description={t(
                        'Configure room types, wards, beds and maintenance blocks.',
                    )}
                    actions={
                        <>
                            {can('room-booking.view.all') && (
                                <Button variant="outline" asChild>
                                    <Link href={bookingsIndex()}>
                                        <CalendarRange />
                                        {t('Room Bookings')}
                                    </Link>
                                </Button>
                            )}
                            {canCreate && (
                                <Button
                                    onClick={() => {
                                        setEditingRoom(undefined);
                                        setRoomDialogOpen(true);
                                    }}
                                >
                                    <Plus />
                                    {t('New room')}
                                </Button>
                            )}
                        </>
                    }
                />

                <DataTableToolbar
                    searchValue={search}
                    onSearchChange={(value) => {
                        setSearch(value);
                        apply({ search: value, page: 1 });
                    }}
                    searchPlaceholder={t('Search rooms, types or beds…')}
                />

                <Tabs defaultValue="rooms" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="rooms">
                            {t('Rooms')} ({rooms.meta.total})
                        </TabsTrigger>
                        <TabsTrigger value="types">
                            {t('Room types')} ({roomTypes.meta.total})
                        </TabsTrigger>
                        <TabsTrigger value="beds">
                            {t('Beds')} ({beds.meta.total})
                        </TabsTrigger>
                        <TabsTrigger value="blocks">
                            {t('Blocks')} ({roomBlocks.meta.total})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="rooms" className="space-y-4">
                        <DataTable
                            columns={roomColumns}
                            data={rooms.data}
                            isLoading={isLoading}
                            emptyState={{
                                icon: BedDouble,
                                title: t('No rooms found'),
                                description: t(
                                    'Add rooms to manage inpatient admissions and beds.',
                                ),
                            }}
                        />
                        <DataTablePagination
                            meta={rooms.meta}
                            disabled={isLoading}
                            onPageChange={(page) => apply({ page }, true)}
                        />
                    </TabsContent>

                    <TabsContent value="types" className="space-y-4">
                        {canCreate && (
                            <div className="flex justify-end">
                                <Button
                                    size="sm"
                                    onClick={() => {
                                        setEditingType(undefined);
                                        setTypeDialogOpen(true);
                                    }}
                                >
                                    <Plus />
                                    {t('New room type')}
                                </Button>
                            </div>
                        )}
                        <DataTable
                            columns={typeColumns}
                            data={roomTypes.data}
                            emptyState={{
                                icon: BedDouble,
                                title: t('No room types found'),
                                description: t(
                                    'Create room types such as Private Cabin or General Ward.',
                                ),
                            }}
                        />
                    </TabsContent>

                    <TabsContent value="beds" className="space-y-4">
                        {canCreate && (
                            <div className="flex justify-end">
                                <Button
                                    size="sm"
                                    onClick={() => {
                                        setEditingBed(undefined);
                                        setBedDialogOpen(true);
                                    }}
                                >
                                    <Plus />
                                    {t('New bed')}
                                </Button>
                            </div>
                        )}
                        <DataTable
                            columns={bedColumns}
                            data={beds.data}
                            emptyState={{
                                icon: BedDouble,
                                title: t('No beds found'),
                                description: t(
                                    'Assign beds inside rooms for granular booking.',
                                ),
                            }}
                        />
                    </TabsContent>

                    <TabsContent value="blocks" className="space-y-4">
                        {canCreate && (
                            <div className="flex justify-end">
                                <Button
                                    size="sm"
                                    onClick={() => {
                                        setEditingBlock(undefined);
                                        setBlockDialogOpen(true);
                                    }}
                                >
                                    <Plus />
                                    {t('Block room / bed')}
                                </Button>
                            </div>
                        )}
                        <DataTable
                            columns={blockColumns}
                            data={roomBlocks.data}
                            emptyState={{
                                icon: BedDouble,
                                title: t('No room blocks found'),
                                description: t(
                                    'Block rooms or beds during maintenance.',
                                ),
                            }}
                        />
                    </TabsContent>
                </Tabs>
            </div>

            <RoomTypeFormDialog
                open={typeDialogOpen}
                onOpenChange={setTypeDialogOpen}
                roomType={editingType}
            />

            <RoomFormDialog
                open={roomDialogOpen}
                onOpenChange={setRoomDialogOpen}
                roomTypes={allRoomTypes}
                statuses={roomStatuses}
                room={editingRoom}
            />

            <BedFormDialog
                open={bedDialogOpen}
                onOpenChange={setBedDialogOpen}
                rooms={allRooms}
                statuses={bedStatuses}
                bed={editingBed}
            />

            <RoomBlockFormDialog
                open={blockDialogOpen}
                onOpenChange={setBlockDialogOpen}
                rooms={allRooms}
                beds={allBeds}
                block={editingBlock}
            />

            <ConfirmDialog
                open={deleteTarget !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeleteTarget(null);
                    }
                }}
                title={t('Confirm deletion')}
                description={t('This record will be permanently deleted.')}
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />
        </>
    );
}

RoomsIndex.layout = {
    breadcrumbs: [{ title: 'Rooms & Beds', href: index() }],
};
