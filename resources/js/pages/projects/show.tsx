import { Head, Link, setLayoutProps } from '@inertiajs/react';
import { FolderKanban, ListTodo, Pencil, Plus, Trash2 } from 'lucide-react';
import ProjectController from '@/actions/App/Http/Controllers/ProjectController';
import DeleteDialog from '@/components/delete-dialog';
import DetailItem from '@/components/detail-item';
import DueDate from '@/components/due-date';
import EmptyState from '@/components/empty-state';
import ListToolbar from '@/components/list-toolbar';
import PageHeader from '@/components/page-header';
import Pagination from '@/components/pagination';
import StatusBadge from '@/components/status-badge';
import TaskTable from '@/components/tasks/task-table';
import { Button } from '@/components/ui/button';
import { useListFilters } from '@/hooks/use-list-filters';
import { formatDate } from '@/lib/format';
import { edit, index, show } from '@/routes/projects';
import { create as createTask } from '@/routes/tasks';
import type {
    Filters,
    Option,
    Paginated,
    Project,
    Status,
    Task,
} from '@/types';

export default function ShowProject({
    project,
    tasks,
    filters,
    statuses,
    can,
}: {
    project: Project;
    tasks: Paginated<Task>;
    filters: Filters;
    statuses: Option<Status>[];
    can: { create_task: boolean };
}) {
    setLayoutProps({
        breadcrumbs: [
            { title: 'Projects', href: index() },
            { title: project.name, href: show(project.id) },
        ],
    });

    const listFilters = useListFilters(show.url(project.id), filters, [
        'tasks',
        'filters',
    ]);

    return (
        <>
            <Head title={project.name} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={project.name}
                    description={
                        <div className="flex flex-wrap items-center gap-3">
                            <StatusBadge
                                status={project.status}
                                label={project.status_label}
                            />
                            <DueDate
                                date={project.due_date}
                                status={project.status}
                            />
                        </div>
                    }
                    actions={
                        <>
                            {project.can.update && (
                                <Button variant="outline" asChild>
                                    <Link href={edit(project.id)}>
                                        <Pencil />
                                        Edit
                                    </Link>
                                </Button>
                            )}
                            {project.can.delete && (
                                <DeleteDialog
                                    form={ProjectController.destroy.form(
                                        project.id,
                                    )}
                                    title={`Delete "${project.name}"?`}
                                    description="The project and all of its tasks will be permanently deleted."
                                    trigger={
                                        <Button variant="outline">
                                            <Trash2 />
                                            Delete
                                        </Button>
                                    }
                                />
                            )}
                        </>
                    }
                />

                <section className="grid gap-6 rounded-xl border p-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:p-6">
                    <div className="space-y-4">
                        {project.image_url ? (
                            <img
                                src={project.image_url}
                                alt={project.name}
                                className="aspect-[16/7] w-full rounded-lg object-cover"
                            />
                        ) : (
                            <div className="flex aspect-[16/7] w-full items-center justify-center rounded-lg bg-muted">
                                <FolderKanban className="size-10 text-muted-foreground/60" />
                            </div>
                        )}
                        <p className="text-sm whitespace-pre-line text-muted-foreground">
                            {project.description || 'No description.'}
                        </p>
                    </div>

                    <dl className="grid content-start gap-4 text-sm">
                        <DetailItem label="Status">
                            <StatusBadge
                                status={project.status}
                                label={project.status_label}
                            />
                        </DetailItem>
                        <DetailItem label="Due date">
                            <DueDate
                                date={project.due_date}
                                status={project.status}
                            />
                        </DetailItem>
                        <DetailItem label="Tasks">
                            {project.tasks_count ?? 0}
                        </DetailItem>
                        <DetailItem label="Created by">
                            {project.creator?.name ?? '—'}
                        </DetailItem>
                        <DetailItem label="Created">
                            {formatDate(project.created_at)}
                        </DetailItem>
                    </dl>
                </section>

                <section className="flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-4">
                        <h2 className="text-lg font-semibold">Tasks</h2>
                        {can.create_task && (
                            <Button asChild size="sm">
                                <Link
                                    href={createTask({
                                        query: { project_id: project.id },
                                    })}
                                >
                                    <Plus />
                                    New task
                                </Link>
                            </Button>
                        )}
                    </div>

                    <ListToolbar
                        listFilters={listFilters}
                        searchPlaceholder="Search tasks…"
                        selects={[
                            {
                                key: 'status',
                                label: 'Statuses',
                                options: statuses,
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
                        />
                    ) : (
                        <TaskTable tasks={tasks.data} showProject={false} />
                    )}

                    <Pagination meta={tasks.meta} only={['tasks']} />
                </section>
            </div>
        </>
    );
}
