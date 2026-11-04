import { Form, Link } from '@inertiajs/react';
import type { RouteFormDefinition } from '@/wayfinder';
import FormField from '@/components/form-field';
import ImageInput from '@/components/image-input';
import SelectField from '@/components/select-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Option, Project, Status } from '@/types';

/**
 * The create and edit form of a project.
 */
export default function ProjectForm({
    form,
    project,
    statuses,
    submitLabel,
    cancelHref,
}: {
    form: RouteFormDefinition<'post'>;
    project?: Project;
    statuses: Option<Status>[];
    submitLabel: string;
    cancelHref: string;
}) {
    return (
        <Form {...form} className="max-w-2xl space-y-6">
            {({ errors, processing, progress }) => (
                <>
                    <FormField id="name" label="Name" error={errors.name}>
                        <Input
                            id="name"
                            name="name"
                            defaultValue={project?.name}
                            required
                            maxLength={255}
                            autoFocus
                            aria-invalid={!!errors.name || undefined}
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
                            defaultValue={project?.description ?? ''}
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
                                options={statuses}
                                defaultValue={project?.status ?? 'not_started'}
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
                                defaultValue={project?.due_date ?? ''}
                                aria-invalid={!!errors.due_date || undefined}
                            />
                        </FormField>
                    </div>

                    <FormField
                        id="image"
                        label="Image"
                        error={errors.image}
                        optional
                    >
                        <ImageInput
                            id="image"
                            currentImageUrl={project?.image_url}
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
                        <Button variant="ghost" asChild>
                            <Link href={cancelHref}>Cancel</Link>
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}
