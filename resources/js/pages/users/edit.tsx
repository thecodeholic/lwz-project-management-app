import { Head, setLayoutProps } from '@inertiajs/react';
import UserController from '@/actions/App/Http/Controllers/UserController';
import PageHeader from '@/components/page-header';
import UserForm from '@/components/users/user-form';
import { edit, index } from '@/routes/users';
import type { ManagedUser, Option, Role } from '@/types';

export default function EditUser({
    user,
    roles,
    passwordRules,
}: {
    user: ManagedUser;
    roles: Option<Role>[];
    passwordRules: string;
}) {
    setLayoutProps({
        breadcrumbs: [
            { title: 'Users', href: index() },
            { title: user.name, href: edit(user.id) },
        ],
    });

    return (
        <>
            <Head title={`Edit ${user.name}`} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader title="Edit user" description={user.email} />

                <UserForm
                    form={UserController.update.form(user.id)}
                    user={user}
                    roles={roles}
                    passwordRules={passwordRules}
                    submitLabel="Save changes"
                    cancelHref={index.url()}
                />
            </div>
        </>
    );
}
