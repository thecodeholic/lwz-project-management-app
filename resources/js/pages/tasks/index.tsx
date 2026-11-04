import { Head, Link, usePage } from '@inertiajs/react';
import { ListTodo, Plus, SquareKanban, UserRound } from 'lucide-react';
import EmptyState from '@/components/empty-state';
import ListToolbar from '@/components/list-toolbar';
import PageHeader from '@/components/page-header';
import Pagination from '@/components/pagination';
import TaskTable from '@/components/tasks/task-table';
import { Button } from '@/components/ui/button';
import { useListFilters } from '@/hooks/use-list-filters';
import { board, create, index } from '@/routes/tasks';
import type {
    Filters,
    Option,
    Paginated,
    ProjectSummary,
    Status,
    Task,
    UserSummary,
} from '@/types';

export default function TasksIndex({
    tasks,
    filters,
    statuses,
    projects,
    users,
    can,
}: {
    tasks: Paginated<Task>;
    filters: Filters;
    statuses: Option<Status>[];
    projects: ProjectSummary[];
    users: UserSummary[];
    can: { create: boolean };
}) {
    const { auth } = usePage().props;
    const listFilters = useListFilters(index.url(), filters, [
        'tasks',
        'filters',
    ]);
    const myId = String(auth.user.id);
    const showingMine = listFilters.filters.assigned_user_id === myId;

    return (
        <>
            <Head title="Tasks" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Tasks"
                    description="Every task across all projects."
                    actions={
                        <>
                            <Button
                                variant={showingMine ? 'secondary' : 'outline'}
                                aria-pressed={showingMine}
                                onClick={() =>
                                    listFilters.setFilter(
                                        'assigned_user_id',
                                        showingMine ? undefined : myId,
                                    )
                                }
                            >
                                <UserRound />
                                My tasks
                            </Button>
                            <Button variant="outline" asChild>
                                <Link href={board()}>
                                    <SquareKanban />
                                    Board view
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
                        { key: 'status', label: 'Statuses', options: statuses },
                        {
                            key: 'project_id',
                            label: 'Projects',
                            options: projects.map((project) => ({
                                value: String(project.id),
                                label: project.name,
                            })),
                        },
                        {
                            key: 'assigned_user_id',
                            label: 'Assignees',
                            options: users.map((user) => ({
                                value: String(user.id),
                                label: user.name,
                            })),
                        },
                    ]}
                />

                {tasks.data.length === 0 ? (
                    <EmptyState
                        icon={ListTodo}
                        title={
                            listFilters.hasFilters
                                ? 'No matching tasks'
                                : 'No tasks yet'
                        }
                        description={
                            listFilters.hasFilters
                                ? 'Try a different search or filter.'
                                : undefined
                        }
                    />
                ) : (
                    <TaskTable tasks={tasks.data} />
                )}

                <Pagination meta={tasks.meta} only={['tasks']} />
            </div>
        </>
    );
}

TasksIndex.layout = {
    breadcrumbs: [{ title: 'Tasks', href: index() }],
};
