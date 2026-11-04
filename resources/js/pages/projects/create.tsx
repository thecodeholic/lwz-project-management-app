import { Head } from '@inertiajs/react';
import ProjectController from '@/actions/App/Http/Controllers/ProjectController';
import PageHeader from '@/components/page-header';
import ProjectForm from '@/components/projects/project-form';
import { create, index } from '@/routes/projects';
import type { Option, Status } from '@/types';

export default function CreateProject({
    statuses,
}: {
    statuses: Option<Status>[];
}) {
    return (
        <>
            <Head title="New project" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="New project"
                    description="Create a project to group related tasks."
                />

                <ProjectForm
                    form={ProjectController.store.form()}
                    statuses={statuses}
                    submitLabel="Create project"
                    cancelHref={index.url()}
                />
            </div>
        </>
    );
}

CreateProject.layout = {
    breadcrumbs: [
        { title: 'Projects', href: index() },
        { title: 'New project', href: create() },
    ],
};
