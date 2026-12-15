import { Badge } from '@/components/ui/badge';

type Variant = 'default' | 'secondary' | 'destructive' | 'outline';

const STATUS_VARIANTS: Record<string, Variant> = {
    active: 'default',
    available: 'default',
    confirmed: 'default',
    checked_in: 'default',
    ready_for_doctor: 'default',
    in_consultation: 'default',
    completed: 'default',
    paid: 'default',
    issued: 'default',
    shared: 'default',
    sent: 'default',
    delivered: 'default',
    published: 'default',
    resolved: 'default',
    reserved: 'secondary',
    requested: 'secondary',
    draft: 'secondary',
    pending: 'secondary',
    partial: 'secondary',
    booked: 'secondary',
    occupied: 'secondary',
    paused: 'secondary',
    queued: 'secondary',
    open: 'secondary',
    in_progress: 'secondary',
    inactive: 'outline',
    checked_out: 'outline',
    skipped: 'outline',
    hidden: 'outline',
    closed: 'outline',
    expired: 'outline',
    blocked: 'destructive',
    cancelled: 'destructive',
    no_show: 'destructive',
    missed: 'destructive',
    maintenance: 'destructive',
    failed: 'destructive',
    revoked: 'destructive',
};

type Props = {
    status: string;
    label?: string;
};

export function ClinicStatusBadge({ status, label }: Props) {
    const variant = STATUS_VARIANTS[status] ?? 'outline';

    return <Badge variant={variant}>{label ?? status}</Badge>;
}
