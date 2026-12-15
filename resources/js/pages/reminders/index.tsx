import { Head, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    MessageSquareText,
    MoreHorizontal,
    Pencil,
    Plus,
    Send,
    Sparkles,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/app/confirm-dialog';
import { DataTable } from '@/components/app/data-table/data-table';
import { DataTablePagination } from '@/components/app/data-table/data-table-pagination';
import { DataTablePerPage } from '@/components/app/data-table/data-table-per-page';
import { DataTableToolbar } from '@/components/app/data-table/data-table-toolbar';
import { PageHeader } from '@/components/app/page-header';
import { ReminderFormDialog } from '@/components/clinic/reminder-dialog';
import { ClinicStatusBadge } from '@/components/clinic/status-badge';
import { Badge } from '@/components/ui/badge';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCan } from '@/hooks/use-can';
import {
    useDataTableFilters,
    type TableFilters,
} from '@/hooks/use-data-table-filters';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateTime } from '@/lib/format';
import {
    destroy,
    dispatch,
    dispatchDue,
    generate,
    index,
} from '@/routes/reminders';
import type {
    Appointment,
    FollowUp,
    Paginated,
    Patient,
    Reminder,
    SelectOption,
    SmsAttempt,
} from '@/types';

type Filters = {
    search?: string | null;
    kind?: string | null;
    status?: string | null;
    sms_status?: string | null;
    tab?: string | null;
    page?: string | number | null;
    per_page?: string | number | null;
};

type Props = {
    reminders: Paginated<Reminder>;
    smsAttempts: Paginated<SmsAttempt>;
    filters: Filters;
    kinds: SelectOption[];
    statuses: SelectOption[];
    smsStatuses: SelectOption[];
    patients: Patient[];
    appointments: Appointment[];
    followUps: FollowUp[];
};

export default function RemindersIndex({
    reminders,
    smsAttempts,
    filters,
    kinds,
    statuses,
    smsStatuses,
    patients,
    appointments,
    followUps,
}: Props) {
    const can = useCan();
    const { t } = useTranslation();

    const [activeTab, setActiveTab] = useState<string>(
        filters.tab === 'attempts' ? 'attempts' : 'reminders',
    );
    const [search, setSearch] = useState(filters.search ?? '');
    const [kind, setKind] = useState(filters.kind ?? 'all');
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [smsStatus, setSmsStatus] = useState(filters.sms_status ?? 'all');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Reminder | undefined>(undefined);
    const [pendingDelete, setPendingDelete] = useState<Reminder | null>(null);

    const { apply, isLoading } = useDataTableFilters(
        index.url(),
        filters as TableFilters,
    );

    const canDispatch = can('reminder.dispatch');
    const canCreate = can('reminder.create');
    const canUpdate = can('reminder.update');
    const canDelete = can('reminder.delete');

    const reminderColumns: ColumnDef<Reminder>[] = [
        {
            id: 'patient',
            header: () => t('Patient'),
            cell: ({ row }) => (
                <div>
                    <div className="font-medium">
                        {row.original.patient?.name ??
                            `#${row.original.patient_id}`}
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {row.original.patient?.phone ?? '—'}
                    </div>
                </div>
            ),
        },
        {
            accessorKey: 'kind',
            header: () => t('Kind'),
            cell: ({ row }) => (
                <Badge variant="outline">
                    {row.original.kind_label ?? row.original.kind}
                </Badge>
            ),
        },
        {
            accessorKey: 'send_at',
            header: () => t('Scheduled for'),
            cell: ({ row }) => formatDateTime(row.original.send_at),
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
            id: 'attempts',
            header: () => t('SMS attempts'),
            cell: ({ row }) => (
                <span className="text-sm text-muted-foreground">
                    {(row.original.sms_attempts ?? []).length}
                </span>
            ),
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">{t('Actions')}</span>,
            cell: ({ row }) => {
                if (!canDispatch && !canUpdate && !canDelete) {
                    return null;
                }

                return (
                    <div className="flex justify-end">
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
                                {canDispatch && (
                                    <DropdownMenuItem
                                        onSelect={() =>
                                            router.post(
                                                dispatch.url(row.original.id),
                                                {},
                                                { preserveScroll: true },
                                            )
                                        }
                                    >
                                        <Send className="mr-2 size-4" />
                                        {t('Dispatch SMS now')}
                                    </DropdownMenuItem>
                                )}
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
                                {canDelete && (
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

    const attemptColumns: ColumnDef<SmsAttempt>[] = [
        {
            id: 'patient',
            header: () => t('Patient'),
            cell: ({ row }) =>
                row.original.reminder?.patient?.name ??
                `Reminder #${row.original.reminder_id}`,
        },
        {
            accessorKey: 'recipient',
            header: () => t('Recipient'),
        },
        {
            accessorKey: 'provider_reference',
            header: () => t('Provider ref'),
            cell: ({ row }) => row.original.provider_reference ?? '—',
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
            accessorKey: 'attempted_at',
            header: () => t('Attempted at'),
            cell: ({ row }) => formatDateTime(row.original.attempted_at),
        },
        {
            accessorKey: 'error_message',
            header: () => t('Error'),
            cell: ({ row }) => (
                <span className="line-clamp-1 max-w-xs text-xs text-muted-foreground">
                    {row.original.error_message ?? '—'}
                </span>
            ),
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
            <Head title={t('Reminders & SMS')} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <PageHeader
                    title={t('Reminders & SMS')}
                    description={t(
                        'Manage patient visit, follow-up and medication SMS reminders and inspect delivery attempts.',
                    )}
                    actions={
                        <div className="flex flex-wrap gap-2">
                            {canDispatch && (
                                <>
                                    <Button
                                        variant="outline"
                                        onClick={() =>
                                            router.post(
                                                generate.url(),
                                                {},
                                                { preserveScroll: true },
                                            )
                                        }
                                    >
                                        <Sparkles className="mr-1.5 size-4" />
                                        {t('Generate upcoming')}
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        onClick={() =>
                                            router.post(
                                                dispatchDue.url(),
                                                {},
                                                { preserveScroll: true },
                                            )
                                        }
                                    >
                                        <Send className="mr-1.5 size-4" />
                                        {t('Dispatch due')}
                                    </Button>
                                </>
                            )}
                            {canCreate && (
                                <Button
                                    onClick={() => {
                                        setEditing(undefined);
                                        setFormOpen(true);
                                    }}
                                >
                                    <Plus />
                                    {t('New reminder')}
                                </Button>
                            )}
                        </div>
                    }
                />

                <Tabs
                    value={activeTab}
                    onValueChange={(value) => {
                        setActiveTab(value);
                        apply({ tab: value, page: 1 }, true);
                    }}
                >
                    <TabsList>
                        <TabsTrigger value="reminders">
                            {t('Scheduled reminders')} ({reminders.meta.total})
                        </TabsTrigger>
                        <TabsTrigger value="attempts">
                            {t('SMS delivery log')} ({smsAttempts.meta.total})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="reminders" className="mt-4 space-y-4">
                        <DataTableToolbar
                            searchValue={search}
                            onSearchChange={(value) => {
                                setSearch(value);
                                apply({ search: value, page: 1 });
                            }}
                            searchPlaceholder={t(
                                'Search patient name, phone or dedupe key…',
                            )}
                        >
                            <Select
                                value={kind}
                                onValueChange={(value) => {
                                    setKind(value);
                                    apply(
                                        {
                                            kind:
                                                value === 'all'
                                                    ? undefined
                                                    : value,
                                            page: 1,
                                        },
                                        true,
                                    );
                                }}
                            >
                                <SelectTrigger className="w-44">
                                    <SelectValue placeholder={t('All kinds')} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        {t('All kinds')}
                                    </SelectItem>
                                    {kinds.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={status}
                                onValueChange={(value) => {
                                    setStatus(value);
                                    apply(
                                        {
                                            status:
                                                value === 'all'
                                                    ? undefined
                                                    : value,
                                            page: 1,
                                        },
                                        true,
                                    );
                                }}
                            >
                                <SelectTrigger className="w-40">
                                    <SelectValue
                                        placeholder={t('All statuses')}
                                    />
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
                                value={reminders.meta.per_page}
                                disabled={isLoading}
                                onChange={(perPage) =>
                                    apply({ per_page: perPage, page: 1 }, true)
                                }
                            />
                        </DataTableToolbar>

                        <DataTable
                            columns={reminderColumns}
                            data={reminders.data}
                            isLoading={isLoading}
                            emptyState={{
                                icon: Send,
                                title: t('No reminders found'),
                                description: t(
                                    'Generate upcoming reminders from scheduled visits, follow-ups and medications.',
                                ),
                            }}
                        />

                        <DataTablePagination
                            meta={reminders.meta}
                            disabled={isLoading}
                            onPageChange={(page) => apply({ page }, true)}
                        />
                    </TabsContent>

                    <TabsContent value="attempts" className="mt-4 space-y-4">
                        <DataTableToolbar
                            searchValue={search}
                            onSearchChange={(value) => {
                                setSearch(value);
                                apply({ search: value, page: 1 });
                            }}
                            searchPlaceholder={t(
                                'Search recipient or provider reference…',
                            )}
                        >
                            <Select
                                value={smsStatus}
                                onValueChange={(value) => {
                                    setSmsStatus(value);
                                    apply(
                                        {
                                            sms_status:
                                                value === 'all'
                                                    ? undefined
                                                    : value,
                                            page: 1,
                                        },
                                        true,
                                    );
                                }}
                            >
                                <SelectTrigger className="w-40">
                                    <SelectValue
                                        placeholder={t('All statuses')}
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        {t('All statuses')}
                                    </SelectItem>
                                    {smsStatuses.map((option) => (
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
                                value={smsAttempts.meta.per_page}
                                disabled={isLoading}
                                onChange={(perPage) =>
                                    apply({ per_page: perPage, page: 1 }, true)
                                }
                            />
                        </DataTableToolbar>

                        <DataTable
                            columns={attemptColumns}
                            data={smsAttempts.data}
                            isLoading={isLoading}
                            emptyState={{
                                icon: MessageSquareText,
                                title: t('No SMS attempts recorded'),
                                description: t(
                                    'Delivery attempts appear here after reminders are dispatched.',
                                ),
                            }}
                        />

                        <DataTablePagination
                            meta={smsAttempts.meta}
                            disabled={isLoading}
                            onPageChange={(page) => apply({ page }, true)}
                        />
                    </TabsContent>
                </Tabs>
            </div>

            <ReminderFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                patients={patients}
                appointments={appointments}
                followUps={followUps}
                kinds={kinds}
                statuses={statuses}
                reminder={editing}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title={t('Delete reminder?')}
                description={
                    pendingDelete
                        ? t(
                              'This scheduled reminder and its delivery attempts will be permanently deleted.',
                          )
                        : undefined
                }
                confirmLabel={t('Delete')}
                destructive
                onConfirm={confirmDelete}
            />
        </>
    );
}

RemindersIndex.layout = {
    breadcrumbs: [{ title: 'Reminders & SMS', href: index() }],
};
