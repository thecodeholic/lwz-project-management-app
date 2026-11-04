import { Form, Link } from '@inertiajs/react';
import type { RouteFormDefinition } from '@/wayfinder';
import FormField from '@/components/form-field';
import ImageInput from '@/components/image-input';
import SelectField from '@/components/select-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type {
    Option,
    ProjectSummary,
    Status,
    Task,
    UserSummary,
} from '@/types';

export type TaskFormOptions = {
    statuses: Option<Status>[];
    projects: ProjectSummary[];
    users: UserSummary[];
};

/**
 * The create and edit form of a task.
 *
 * Pass `cancelHref` to cancel by navigating away, or `onCancel` when the form
 * lives inside a dialog.
 */
export default function TaskForm({
    form,
    task,
    projectId,
    options,
    submitLabel,
    cancelHref,
    onCancel,
    onSuccess,
    className = 'max-w-2xl space-y-6',
}: {
    form: RouteFormDefinition<'post'>;
    task?: Task;
    projectId?: number | null;
    options: TaskFormOptions;
    submitLabel: string;
    cancelHref?: string;
    onCancel?: () => void;
    onSuccess?: () => void;
    className?: string;
}) {
    const projectOptions = options.projects.map((project) => ({
        value: String(project.id),
        label: project.name,
    }));

    const userOptions = options.users.map((user) => ({
        value: String(user.id),
        label: user.name,
    }));

    const selectedProjectId = task?.project_id ?? projectId;

    return (
        <Form
            {...form}
            className={className}
            options={{ preserveScroll: true }}
            onSuccess={onSuccess}
        >
            {({ errors, processing, progress }) => (
                <>
                    <FormField id="name" label="Name" error={errors.name}>
                        <Input
                            id="name"
                            name="name"
                            defaultValue={task?.name}
                            required
                            maxLength={255}
                            autoFocus
                            aria-invalid={!!errors.name || undefined}
                        />
                    </FormField>

                    <FormField
                        id="project_id"
                        label="Project"
                        error={errors.project_id}
                    >
                        <SelectField
                            id="project_id"
                            name="project_id"
                            options={projectOptions}
                            defaultValue={
                                selectedProjectId
                                    ? String(selectedProjectId)
                                    : null
                            }
                            placeholder="Select a project"
                            invalid={!!errors.project_id}
                        />
                    </FormField>

                    <FormField
                        id="description"
                        label="Description"
                        error={errors.description}
                        optional
                    >
                        <Textarea
                            id="description"
                            name="description"
                            defaultValue={task?.description ?? ''}
                            rows={5}
                            maxLength={5000}
                            aria-invalid={!!errors.description || undefined}
                        />
                    </FormField>

                    <div className="grid gap-6 sm:grid-cols-2">
                        <FormField
                            id="status"
                            label="Status"
                            error={errors.status}
                        >
                            <SelectField
                                id="status"
                                name="status"
                                options={options.statuses}
                                defaultValue={task?.status ?? 'not_started'}
                                invalid={!!errors.status}
                            />
                        </FormField>

                        <FormField
                            id="due_date"
                            label="Due date"
                            error={errors.due_date}
                            optional
                        >
                            <Input
                                id="due_date"
                                name="due_date"
                                type="date"
                                defaultValue={task?.due_date ?? ''}
                                aria-invalid={!!errors.due_date || undefined}
                            />
                        </FormField>
                    </div>

                    <FormField
                        id="assigned_user_id"
                        label="Assignee"
                        error={errors.assigned_user_id}
                        optional
                    >
                        <SelectField
                            id="assigned_user_id"
                            name="assigned_user_id"
                            options={userOptions}
                            defaultValue={
                                task?.assigned_user_id
                                    ? String(task.assigned_user_id)
                                    : null
                            }
                            emptyLabel="Unassigned"
                            invalid={!!errors.assigned_user_id}
                        />
                    </FormField>

                    <FormField
                        id="image"
                        label="Image"
                        error={errors.image}
                        optional
                    >
                        <ImageInput
                            id="image"
                            currentImageUrl={task?.image_url}
                            invalid={!!errors.image}
                        />
                    </FormField>

                    {progress && (
                        <progress
                            value={progress.percentage}
                            max={100}
                            className="w-full"
                        />
                    )}

                    <div className="flex items-center gap-2">
                        <Button type="submit" disabled={processing}>
                            {submitLabel}
                        </Button>
                        {cancelHref && (
                            <Button variant="ghost" asChild>
                                <Link href={cancelHref}>Cancel</Link>
                            </Button>
                        )}
                        {onCancel && (
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={onCancel}
                            >
                                Cancel
                            </Button>
                        )}
                    </div>
                </>
            )}
        </Form>
    );
}
