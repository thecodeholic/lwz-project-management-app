import { Head, Link } from '@inertiajs/react';
import { List, Plus } from 'lucide-react';
import { useState } from 'react';
import ListToolbar from '@/components/list-toolbar';
import PageHeader from '@/components/page-header';
import TaskBoardCard from '@/components/tasks/task-board-card';
import TaskDialog from '@/components/tasks/task-dialog';
import type { TaskFormOptions } from '@/components/tasks/task-form';
import { Button } from '@/components/ui/button';
import { useListFilters } from '@/hooks/use-list-filters';
import { cn } from '@/lib/utils';
import { board, create, index } from '@/routes/tasks';
import type { Filters, Status, Task } from '@/types';

const columnAccents: Record<Status, string> = {
    not_started: 'bg-neutral-400',
    in_progress: 'bg-amber-500',
    completed: 'bg-emerald-500',
};

export default function TasksBoard({
    tasks,
    filters,
    can,
    ...options
}: TaskFormOptions & {
    tasks: Task[];
    filters: Filters;
    can: { create: boolean };
}) {
    const listFilters = useListFilters(board.url(), filters, [
        'tasks',
        'filters',
    ]);
    const [openTaskId, setOpenTaskId] = useState<number | null>(null);
    const openTask = tasks.find((task) => task.id === openTaskId) ?? null;

    return (
        <>
            <Head title="Task board" />

            <div className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Task board"
                    description="Every task across all projects, grouped by status."
                    actions={
                        <>
                            <Button variant="outline" asChild>
                                <Link href={index()}>
                                    <List />
                                    List view
                                </Link>
                            </Button>
                            {can.create && (
                                <Button asChild>
                                    <Link href={create()}>
                                        <Plus />
                                        New task
                                    </Link>
                                </Button>
                            )}
                        </>
                    }
                />

                <ListToolbar
                    listFilters={listFilters}
                    searchPlaceholder="Search tasks…"
                    selects={[
                        {
                            key: 'project_id',
                            label: 'Projects',
                            options: options.projects.map((project) => ({
                                value: String(project.id),
                                label: project.name,
                            })),
                        },
                        {
                            key: 'assigned_user_id',
                            label: 'Assignees',
                            options: options.users.map((user) => ({
                                value: String(user.id),
                                label: user.name,
                            })),
                        },
                    ]}
                />

                <div className="-mx-4 flex flex-1 snap-x gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
                    {options.statuses.map((status) => {
                        const columnTasks = tasks.filter(
                            (task) => task.status === status.value,
                        );

                        return (
                            <section
                                key={status.value}
                                aria-label={status.label}
                                className="flex w-72 shrink-0 snap-start flex-col rounded-xl bg-muted/50 md:w-auto"
                            >
                                <header className="flex items-center gap-2 px-3 pt-3 pb-2">
                                    <span
                                        className={cn(
                                            'size-2 rounded-full',
                                            columnAccents[status.value],
                                        )}
                                    />
                                    <h2 className="text-sm font-semibold">
                                        {status.label}
                                    </h2>
                                    <span className="ml-auto rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
                                        {columnTasks.length}
                                    </span>
                                </header>

                                <div className="flex flex-col gap-2 p-2 pt-0">
                                    {columnTasks.length === 0 ? (
                                        <p className="rounded-lg border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">
                                            No tasks
                                        </p>
                                    ) : (
                                        columnTasks.map((task) => (
                                            <TaskBoardCard
                                                key={task.id}
                                                task={task}
                                                onOpen={(task) =>
                                                    setOpenTaskId(task.id)
                                                }
                                            />
                                        ))
                                    )}
                                </div>
                            </section>
                        );
                    })}
                </div>
            </div>

            <TaskDialog
                task={openTask}
                options={options}
                onClose={() => setOpenTaskId(null)}
            />
        </>
    );
}

TasksBoard.layout = {
    breadcrumbs: [
        { title: 'Tasks', href: index() },
        { title: 'Board', href: board() },
    ],
};
