import type { Status } from '@/types';

const dateFormatter = new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
});

/**
 * Format a "YYYY-MM-DD" date for display without shifting it across time zones.
 */
export function formatDate(date: string | null): string {
    if (!date) {
        return '—';
    }

    const [year, month, day] = date.slice(0, 10).split('-').map(Number);

    return dateFormatter.format(new Date(year, month - 1, day));
}

/**
 * Determine whether an unfinished item is past its due date.
 */
export function isOverdue(dueDate: string | null, status: Status): boolean {
    if (!dueDate || status === 'completed') {
        return false;
    }

    const today = new Date();
    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0'),
    ].join('-');

    return dueDate.slice(0, 10) < todayString;
}
