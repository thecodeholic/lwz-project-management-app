import { Head, setLayoutProps } from '@inertiajs/react';
import TaskController from '@/actions/App/Http/Controllers/TaskController';
import PageHeader from '@/components/page-header';
import TaskForm from '@/components/tasks/task-form';
import type { TaskFormOptions } from '@/components/tasks/task-form';
import { edit, index, show } from '@/routes/tasks';
import type { Task } from '@/types';

export default function EditTask({
    task,
    ...options
}: TaskFormOptions & { task: Task }) {
    setLayoutProps({
        breadcrumbs: [
            { title: 'Tasks', href: index() },
            { title: task.name, href: show(task.id) },
            { title: 'Edit', href: edit(task.id) },
        ],
    });

    return (
        <>
            <Head title={`Edit ${task.name}`} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader title="Edit task" description={task.name} />

                <TaskForm
                    form={TaskController.update.form(task.id)}
                    task={task}
                    options={options}
                    submitLabel="Save changes"
                    cancelHref={show.url(task.id)}
                />
            </div>
        </>
    );
}
