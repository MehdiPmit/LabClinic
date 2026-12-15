import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { PatientMatchDecision } from '@/types';

type Props = {
    decision: PatientMatchDecision;
    label?: string;
    className?: string;
};

const variants: Record<PatientMatchDecision, 'default' | 'secondary'> = {
    same_patient: 'default',
    different_person: 'secondary',
};

export function PatientMatchDecisionBadge({
    decision,
    label,
    className,
}: Props) {
    const variant = variants[decision] ?? 'secondary';

    return (
        <Badge variant={variant} className={cn(className)}>
            {label ?? decision}
        </Badge>
    );
}
