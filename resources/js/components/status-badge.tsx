import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Status } from '@/types';

const statusStyles: Record<Status, string> = {
    not_started:
        'border-neutral-200 bg-neutral-100 text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300',
    in_progress:
        'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
    completed:
        'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
};

export default function StatusBadge({
    status,
    label,
    className,
}: {
    status: Status;
    label: string;
    className?: string;
}) {
    return (
        <Badge
            variant="outline"
            className={cn(statusStyles[status], className)}
        >
            {label}
        </Badge>
    );
}
