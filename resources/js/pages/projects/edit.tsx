import { Head, setLayoutProps } from '@inertiajs/react';
import ProjectController from '@/actions/App/Http/Controllers/ProjectController';
import PageHeader from '@/components/page-header';
import ProjectForm from '@/components/projects/project-form';
import { edit, index, show } from '@/routes/projects';
import type { Option, Project, Status } from '@/types';

export default function EditProject({
    project,
    statuses,
}: {
    project: Project;
    statuses: Option<Status>[];
}) {
    setLayoutProps({
        breadcrumbs: [
            { title: 'Projects', href: index() },
            { title: project.name, href: show(project.id) },
            { title: 'Edit', href: edit(project.id) },
        ],
    });

    return (
        <>
            <Head title={`Edit ${project.name}`} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader title="Edit project" description={project.name} />

                <ProjectForm
                    form={ProjectController.update.form(project.id)}
                    project={project}
                    statuses={statuses}
                    submitLabel="Save changes"
                    cancelHref={show.url(project.id)}
                />
            </div>
        </>
    );
}
