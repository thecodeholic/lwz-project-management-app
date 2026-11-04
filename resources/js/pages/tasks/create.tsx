import { Head } from '@inertiajs/react';
import TaskController from '@/actions/App/Http/Controllers/TaskController';
import PageHeader from '@/components/page-header';
import TaskForm from '@/components/tasks/task-form';
import type { TaskFormOptions } from '@/components/tasks/task-form';
import { show as showProject } from '@/routes/projects';
import { create, index } from '@/routes/tasks';

export default function CreateTask({
    projectId,
    ...options
}: TaskFormOptions & { projectId: number | null }) {
    return (
        <>
            <Head title="New task" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="New task"
                    description="Add a task to a project."
                />

                <TaskForm
                    form={TaskController.store.form()}
                    projectId={projectId}
                    options={options}
                    submitLabel="Create task"
                    cancelHref={
                        projectId ? showProject.url(projectId) : index.url()
                    }
                />
            </div>
        </>
    );
}

CreateTask.layout = {
    breadcrumbs: [
        { title: 'Tasks', href: index() },
        { title: 'New task', href: create() },
    ],
};
