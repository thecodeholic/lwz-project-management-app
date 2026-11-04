import { Form, Link } from '@inertiajs/react';
import type { RouteFormDefinition } from '@/wayfinder';
import FormField from '@/components/form-field';
import PasswordInput from '@/components/password-input';
import SelectField from '@/components/select-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ManagedUser, Option, Role } from '@/types';

/**
 * The create and edit form of a user account. When editing, the password is
 * optional, and an admin cannot change their own role.
 */
export default function UserForm({
    form,
    user,
    roles,
    passwordRules,
    submitLabel,
    cancelHref,
}: {
    form: RouteFormDefinition<'post'>;
    user?: ManagedUser;
    roles: Option<Role>[];
    passwordRules: string;
    submitLabel: string;
    cancelHref: string;
}) {
    const isEditing = user !== undefined;
    const canChangeRole = user?.can.change_role ?? true;

    return (
        <Form
            {...form}
            resetOnError={['password', 'password_confirmation']}
            className="max-w-xl space-y-6"
        >
            {({ errors, processing }) => (
                <>
                    <FormField id="name" label="Name" error={errors.name}>
                        <Input
                            id="name"
                            name="name"
                            defaultValue={user?.name}
                            required
                            autoComplete="off"
                            autoFocus
                            aria-invalid={!!errors.name || undefined}
                        />
                    </FormField>

                    <FormField
                        id="email"
                        label="Email address"
                        error={errors.email}
                    >
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            defaultValue={user?.email}
                            required
                            autoComplete="off"
                            aria-invalid={!!errors.email || undefined}
                        />
                    </FormField>

                    <FormField
                        id="role"
                        label="Role"
                        error={errors.role}
                        hint={
                            canChangeRole
                                ? 'Admins can manage projects, users and task assignments.'
                                : 'You cannot change your own role.'
                        }
                    >
                        {canChangeRole ? (
                            <SelectField
                                id="role"
                                name="role"
                                options={roles}
                                defaultValue={user?.role ?? 'user'}
                                invalid={!!errors.role}
                            />
                        ) : (
                            <>
                                <input
                                    type="hidden"
                                    name="role"
                                    value={user?.role}
                                />
                                <Input
                                    id="role"
                                    value={user?.role_label}
                                    disabled
                                    readOnly
                                />
                            </>
                        )}
                    </FormField>

                    <FormField
                        id="password"
                        label={isEditing ? 'New password' : 'Password'}
                        error={errors.password}
                        hint={
                            isEditing
                                ? 'Leave blank to keep the current password.'
                                : undefined
                        }
                        optional={isEditing}
                    >
                        <PasswordInput
                            id="password"
                            name="password"
                            required={!isEditing}
                            autoComplete="new-password"
                            passwordrules={passwordRules}
                            aria-invalid={!!errors.password || undefined}
                        />
                    </FormField>

                    <FormField
                        id="password_confirmation"
                        label="Confirm password"
                        error={errors.password_confirmation}
                        optional={isEditing}
                    >
                        <PasswordInput
                            id="password_confirmation"
                            name="password_confirmation"
                            required={!isEditing}
                            autoComplete="new-password"
                            passwordrules={passwordRules}
                        />
                    </FormField>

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
