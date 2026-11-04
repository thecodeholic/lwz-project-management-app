import DueDate from '@/components/due-date';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import type { Task } from '@/types';

/**
 * A task card in a board column that opens the task when clicked.
 */
export default function TaskBoardCard({
    task,
    onOpen,
}: {
    task: Task;
    onOpen: (task: Task) => void;
}) {
    const getInitials = useInitials();

    return (
        <button
            type="button"
            onClick={() => onOpen(task)}
            className="group w-full rounded-lg border bg-card p-3 text-left shadow-xs transition hover:border-foreground/20 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
            {task.image_url && (
                <img
                    src={task.image_url}
                    alt=""
                    className="mb-3 aspect-[16/7] w-full rounded-md bg-muted object-cover"
                />
            )}

            {task.project && (
                <p className="mb-1 truncate text-xs text-muted-foreground">
                    {task.project.name}
                </p>
            )}

            <p className="text-sm leading-snug font-medium break-words group-hover:underline">
                {task.name}
            </p>

            <div className="mt-3 flex items-center justify-between gap-2">
                {task.due_date ? (
                    <DueDate
                        date={task.due_date}
                        status={task.status}
                        className="text-xs"
                    />
                ) : (
                    <span />
                )}

                {task.assignee && (
                    <Avatar className="size-6" title={task.assignee.name}>
                        <AvatarFallback className="bg-neutral-200 text-[10px] text-black dark:bg-neutral-700 dark:text-white">
                            {getInitials(task.assignee.name)}
                        </AvatarFallback>
                    </Avatar>
                )}
            </div>
        </button>
    );
}
