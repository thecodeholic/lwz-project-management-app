import { Head, Link, usePage } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import {
    CircleCheck,
    CircleDashed,
    CircleDot,
    ListChecks,
    Plus,
} from 'lucide-react';
import EmptyState from '@/components/empty-state';
import PageHeader from '@/components/page-header';
import Pagination from '@/components/pagination';
import TaskTable from '@/components/tasks/task-table';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { create, index as tasksIndex } from '@/routes/tasks';
import type { Paginated, Status, StatusStat, Task } from '@/types';

const statusAppearance: Record<
    Status,
    { icon: LucideIcon; iconClass: string; barClass: string }
> = {
    not_started: {
        icon: CircleDashed,
        iconClass:
            'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300',
        barClass: 'bg-neutral-500 dark:bg-neutral-400',
    },
    in_progress: {
        icon: CircleDot,
        iconClass:
            'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
        barClass: 'bg-amber-500',
    },
    completed: {
        icon: CircleCheck,
        iconClass:
            'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
        barClass: 'bg-emerald-500',
    },
};

export default function Dashboard({
    stats,
    tasks,
}: {
    stats: StatusStat[];
    tasks: Paginated<Task>;
}) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={`Welcome back, ${auth.user.name}`}
                    description="An overview of all tasks and the ones on your plate."
                    actions={
                        <Button asChild>
                            <Link href={create()}>
                                <Plus />
                                New task
                            </Link>
                        </Button>
                    }
                />

                <div className="grid gap-4 sm:grid-cols-3">
                    {stats.map((stat) => (
                        <StatCard
                            key={stat.status}
                            stat={stat}
                            userId={auth.user.id}
                        />
                    ))}
                </div>

                <section className="flex flex-col gap-4">
                    <div className="space-y-1">
                        <h2 className="text-base font-semibold">
                            My active tasks
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Unfinished tasks assigned to you, soonest due first.
                        </p>
                    </div>

                    {tasks.data.length === 0 ? (
                        <EmptyState
                            icon={ListChecks}
                            title="You're all caught up"
                            description="No unfinished tasks are assigned to you."
                        />
                    ) : (
                        <TaskTable tasks={tasks.data} showAssignee={false} />
                    )}

                    <Pagination meta={tasks.meta} only={['tasks']} />
                </section>
            </div>
        </>
    );
}

/**
 * A count of tasks in one status: those assigned to the user and the total.
 */
function StatCard({ stat, userId }: { stat: StatusStat; userId: number }) {
    const { icon: Icon, iconClass, barClass } = statusAppearance[stat.status];
    const share = stat.total > 0 ? (stat.mine / stat.total) * 100 : 0;

    return (
        <Link
            href={tasksIndex({
                query: { status: stat.status, assigned_user_id: userId },
            })}
            className="group flex flex-col gap-4 rounded-xl border bg-card p-5 transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
            <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-muted-foreground">
                    {stat.label}
                </span>
                <span
                    className={cn(
                        'flex size-8 items-center justify-center rounded-full',
                        iconClass,
                    )}
                >
                    <Icon className="size-4" />
                </span>
            </div>

            <div className="flex items-baseline gap-2">
                <span className="text-3xl font-semibold tabular-nums">
                    {stat.mine}
                </span>
                <span className="text-sm text-muted-foreground">
                    mine of{' '}
                    <span className="font-medium text-foreground tabular-nums">
                        {stat.total}
                    </span>{' '}
                    total
                </span>
            </div>

            <div
                className="h-1.5 overflow-hidden rounded-full bg-muted"
                role="img"
                aria-label={`${stat.mine} of ${stat.total} ${stat.label.toLowerCase()} tasks are assigned to you`}
            >
                <div
                    className={cn('h-full rounded-full', barClass)}
                    style={{ width: `${share}%` }}
                />
            </div>
        </Link>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
