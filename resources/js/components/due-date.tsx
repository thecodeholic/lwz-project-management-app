import { CalendarClock } from 'lucide-react';
import { formatDate, isOverdue } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Status } from '@/types';

export default function DueDate({
    date,
    status,
    className,
}: {
    date: string | null;
    status: Status;
    className?: string;
}) {
    const overdue = isOverdue(date, status);

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 text-sm whitespace-nowrap',
                overdue
                    ? 'font-medium text-red-600 dark:text-red-400'
                    : 'text-muted-foreground',
                className,
            )}
            title={overdue ? 'Overdue' : undefined}
        >
            <CalendarClock className="size-3.5 shrink-0" />
            {formatDate(date)}
            {overdue && <span className="sr-only">(overdue)</span>}
        </span>
    );
}
