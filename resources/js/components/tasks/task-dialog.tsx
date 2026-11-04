import { Link } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import TaskController from '@/actions/App/Http/Controllers/TaskController';
import DetailItem from '@/components/detail-item';
import DueDate from '@/components/due-date';
import StatusBadge from '@/components/status-badge';
import TaskForm from '@/components/tasks/task-form';
import type { TaskFormOptions } from '@/components/tasks/task-form';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { show } from '@/routes/tasks';
import type { Task } from '@/types';

/**
 * Open a task from the board: an edit form when the user may update it,
 * otherwise its read-only details.
 */
export default function TaskDialog({
    task,
    options,
    onClose,
}: {
    task: Task | null;
    options: TaskFormOptions;
    onClose: () => void;
}) {
    return (
        <Dialog
            open={task !== null}
            onOpenChange={(open) => !open && onClose()}
        >
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                {task && (
                    <>
                        <DialogHeader>
                            <DialogTitle className="pr-6 leading-snug break-words">
                                {task.name}
                            </DialogTitle>
                            <DialogDescription className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                {task.project && (
                                    <span>in {task.project.name}</span>
                                )}
                                <Link
                                    href={show(task.id)}
                                    className="inline-flex items-center gap-1 font-medium text-foreground hover:underline"
                                >
                                    Open full page
                                    <ExternalLink className="size-3.5" />
                                </Link>
                            </DialogDescription>
                        </DialogHeader>

                        {task.can.update ? (
                            <TaskForm
                                key={task.id}
                                form={TaskController.update.form(task.id, {
                                    query: { from: 'board' },
                                })}
                                task={task}
                                options={options}
                                submitLabel="Save changes"
                                onCancel={onClose}
                                onSuccess={onClose}
                                className="space-y-6"
                            />
                        ) : (
                            <TaskDetails task={task} onClose={onClose} />
                        )}
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}

function TaskDetails({ task, onClose }: { task: Task; onClose: () => void }) {
    return (
        <div className="space-y-6">
            {task.image_url && (
                <img
                    src={task.image_url}
                    alt={task.name}
                    className="max-h-72 w-full rounded-lg bg-muted object-contain"
                />
            )}

            <p className="text-sm whitespace-pre-line text-muted-foreground">
                {task.description || 'No description.'}
            </p>

            <dl className="grid gap-4 text-sm sm:grid-cols-2">
                <DetailItem label="Status">
                    <StatusBadge
                        status={task.status}
                        label={task.status_label}
                    />
                </DetailItem>
                <DetailItem label="Due date">
                    <DueDate date={task.due_date} status={task.status} />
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
            </dl>

            <p className="text-xs text-muted-foreground">
                Only the task's creator or an admin can edit this task.
            </p>

            <div className="flex justify-end">
                <Button variant="outline" onClick={onClose}>
                    Close
                </Button>
            </div>
        </div>
    );
}
