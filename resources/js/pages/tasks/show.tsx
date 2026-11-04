import { Head, Link, setLayoutProps } from '@inertiajs/react';
import { ImageOff, Pencil, Trash2 } from 'lucide-react';
import TaskController from '@/actions/App/Http/Controllers/TaskController';
import DeleteDialog from '@/components/delete-dialog';
import DetailItem from '@/components/detail-item';
import DueDate from '@/components/due-date';
import PageHeader from '@/components/page-header';
import StatusBadge from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';
import { show as showProject } from '@/routes/projects';
import { edit, index, show } from '@/routes/tasks';
import type { Task } from '@/types';

export default function ShowTask({ task }: { task: Task }) {
    setLayoutProps({
        breadcrumbs: [
            { title: 'Tasks', href: index() },
            { title: task.name, href: show(task.id) },
        ],
    });

    return (
        <>
            <Head title={task.name} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={task.name}
                    description={
                        task.project && (
                            <>
                                in{' '}
                                <Link
                                    href={showProject(task.project.id)}
                                    className="font-medium text-foreground hover:underline"
                                >
                                    {task.project.name}
                                </Link>
                            </>
                        )
                    }
                    actions={
                        <>
                            {task.can.update && (
                                <Button variant="outline" asChild>
                                    <Link href={edit(task.id)}>
                                        <Pencil />
                                        Edit
                                    </Link>
                                </Button>
                            )}
                            {task.can.delete && (
                                <DeleteDialog
                                    form={TaskController.destroy.form(task.id)}
                                    title={`Delete "${task.name}"?`}
                                    description="This task will be permanently deleted."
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
                        {task.image_url ? (
                            <img
                                src={task.image_url}
                                alt={task.name}
                                className="max-h-[420px] w-full rounded-lg bg-muted object-contain"
                            />
                        ) : (
                            <div className="flex aspect-[16/7] w-full items-center justify-center rounded-lg bg-muted text-sm text-muted-foreground">
                                <ImageOff className="mr-2 size-4" />
                                No image
                            </div>
                        )}
                        <p className="text-sm whitespace-pre-line text-muted-foreground">
                            {task.description || 'No description.'}
                        </p>
                    </div>

                    <dl className="grid content-start gap-4 text-sm">
                        <DetailItem label="Status">
                            <StatusBadge
                                status={task.status}
                                label={task.status_label}
                            />
                        </DetailItem>
                        <DetailItem label="Due date">
                            <DueDate
                                date={task.due_date}
                                status={task.status}
                            />
                        </DetailItem>
                        <DetailItem label="Assignee">
                            {task.assignee?.name ?? (
                                <span className="text-muted-foreground">
                                    Unassigned
                                </span>
                            )}
                        </DetailItem>
                        <DetailItem label="Created by">
                            {task.creator?.name ?? '—'}
                        </DetailItem>
                        <DetailItem label="Created">
                            {formatDate(task.created_at)}
                        </DetailItem>
                    </dl>
                </section>
            </div>
        </>
    );
}
