import { Head, Link } from '@inertiajs/react';
import { FolderKanban, ListTodo, Pencil, Plus, Trash2 } from 'lucide-react';
import ProjectController from '@/actions/App/Http/Controllers/ProjectController';
import DeleteDialog from '@/components/delete-dialog';
import DueDate from '@/components/due-date';
import EmptyState from '@/components/empty-state';
import ListToolbar from '@/components/list-toolbar';
import PageHeader from '@/components/page-header';
import Pagination from '@/components/pagination';
import StatusBadge from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { useListFilters } from '@/hooks/use-list-filters';
import { create, edit, index, show } from '@/routes/projects';
import type { Filters, Option, Paginated, Project, Status } from '@/types';

export default function ProjectsIndex({
    projects,
    filters,
    statuses,
    can,
}: {
    projects: Paginated<Project>;
    filters: Filters;
    statuses: Option<Status>[];
    can: { create: boolean };
}) {
    const listFilters = useListFilters(index.url(), filters, [
        'projects',
        'filters',
    ]);

    return (
        <>
            <Head title="Projects" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Projects"
                    description="All projects and their progress."
                    actions={
                        can.create && (
                            <Button asChild>
                                <Link href={create()}>
                                    <Plus />
                                    New project
                                </Link>
                            </Button>
                        )
                    }
                />

                <ListToolbar
                    listFilters={listFilters}
                    searchPlaceholder="Search projects…"
                    selects={[
                        { key: 'status', label: 'Statuses', options: statuses },
                    ]}
                />

                {projects.data.length === 0 ? (
                    <EmptyState
                        icon={FolderKanban}
                        title={
                            listFilters.hasFilters
                                ? 'No matching projects'
                                : 'No projects yet'
                        }
                        description={
                            listFilters.hasFilters
                                ? 'Try a different search or status.'
                                : undefined
                        }
                    />
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {projects.data.map((project) => (
                            <ProjectCard key={project.id} project={project} />
                        ))}
                    </div>
                )}

                <Pagination meta={projects.meta} only={['projects']} />
            </div>
        </>
    );
}

ProjectsIndex.layout = {
    breadcrumbs: [{ title: 'Projects', href: index() }],
};

function ProjectCard({ project }: { project: Project }) {
    return (
        <article className="group flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs transition-shadow hover:shadow-md">
            <Link
                href={show(project.id)}
                className="block aspect-[16/7] overflow-hidden bg-muted"
                tabIndex={-1}
                aria-hidden
            >
                {project.image_url ? (
                    <img
                        src={project.image_url}
                        alt=""
                        className="size-full object-cover transition-transform group-hover:scale-[1.02]"
                    />
                ) : (
                    <div className="flex size-full items-center justify-center">
                        <FolderKanban className="size-8 text-muted-foreground/60" />
                    </div>
                )}
            </Link>

            <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                    <Link
                        href={show(project.id)}
                        className="leading-snug font-medium hover:underline"
                    >
                        {project.name}
                    </Link>
                    <StatusBadge
                        status={project.status}
                        label={project.status_label}
                    />
                </div>

                {project.description && (
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                        {project.description}
                    </p>
                )}

                <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-4">
                        <DueDate
                            date={project.due_date}
                            status={project.status}
                        />
                        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                            <ListTodo className="size-3.5" />
                            {project.tasks_count ?? 0}
                        </span>
                    </div>

                    <div className="flex items-center">
                        {project.can.update && (
                            <Button variant="ghost" size="icon" asChild>
                                <Link
                                    href={edit(project.id)}
                                    aria-label={`Edit ${project.name}`}
                                >
                                    <Pencil />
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
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`Delete ${project.name}`}
                                    >
                                        <Trash2 />
                                    </Button>
                                }
                            />
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
}
