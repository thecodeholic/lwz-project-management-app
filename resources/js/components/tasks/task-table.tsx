import { Link } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import TaskController from '@/actions/App/Http/Controllers/TaskController';
import DeleteDialog from '@/components/delete-dialog';
import DueDate from '@/components/due-date';
import StatusBadge from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { show as showProject } from '@/routes/projects';
import { edit, show } from '@/routes/tasks';
import type { Task } from '@/types';

/**
 * A table of tasks with the actions the current user may take on each.
 */
export default function TaskTable({
    tasks,
    showProject: withProject = true,
    showAssignee = true,
}: {
    tasks: Task[];
    showProject?: boolean;
    showAssignee?: boolean;
}) {
    return (
        <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-muted/50 text-left text-xs text-muted-foreground uppercase">
                    <tr>
                        <th className="px-4 py-3 font-medium">Task</th>
                        {withProject && (
                            <th className="px-4 py-3 font-medium">Project</th>
                        )}
                        <th className="px-4 py-3 font-medium">Status</th>
                        {showAssignee && (
                            <th className="px-4 py-3 font-medium">Assignee</th>
                        )}
                        <th className="px-4 py-3 font-medium">Due</th>
                        <th className="px-4 py-3">
                            <span className="sr-only">Actions</span>
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {tasks.map((task) => (
                        <tr key={task.id} className="hover:bg-muted/30">
                            <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                    {task.image_url && (
                                        <img
                                            src={task.image_url}
                                            alt=""
                                            className="size-9 shrink-0 rounded-md object-cover"
                                        />
                                    )}
                                    <Link
                                        href={show(task.id)}
                                        className="font-medium hover:underline"
                                    >
                                        {task.name}
                                    </Link>
                                </div>
                            </td>
                            {withProject && (
                                <td className="px-4 py-3">
                                    {task.project && (
                                        <Link
                                            href={showProject(task.project.id)}
                                            className="text-muted-foreground hover:text-foreground hover:underline"
                                        >
                                            {task.project.name}
                                        </Link>
                                    )}
                                </td>
                            )}
                            <td className="px-4 py-3">
                                <StatusBadge
                                    status={task.status}
                                    label={task.status_label}
                                />
                            </td>
                            {showAssignee && (
                                <td className="px-4 py-3">
                                    {task.assignee ? (
                                        task.assignee.name
                                    ) : (
                                        <span className="text-muted-foreground">
                                            Unassigned
                                        </span>
                                    )}
                                </td>
                            )}
                            <td className="px-4 py-3">
                                <DueDate
                                    date={task.due_date}
                                    status={task.status}
                                />
                            </td>
                            <td className="px-4 py-3">
                                <div className="flex justify-end">
                                    {task.can.update && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            asChild
                                        >
                                            <Link
                                                href={edit(task.id)}
                                                aria-label={`Edit ${task.name}`}
                                            >
                                                <Pencil />
                                            </Link>
                                        </Button>
                                    )}
                                    {task.can.delete && (
                                        <DeleteDialog
                                            form={TaskController.destroy.form(
                                                task.id,
                                            )}
                                            title={`Delete "${task.name}"?`}
                                            description="This task will be permanently deleted."
                                            trigger={
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label={`Delete ${task.name}`}
                                                >
                                                    <Trash2 />
                                                </Button>
                                            }
                                        />
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
