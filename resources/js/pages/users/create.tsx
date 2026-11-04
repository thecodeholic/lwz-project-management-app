import { Head } from '@inertiajs/react';
import UserController from '@/actions/App/Http/Controllers/UserController';
import PageHeader from '@/components/page-header';
import UserForm from '@/components/users/user-form';
import { create, index } from '@/routes/users';
import type { Option, Role } from '@/types';

export default function CreateUser({
    roles,
    passwordRules,
}: {
    roles: Option<Role>[];
    passwordRules: string;
}) {
    return (
        <>
            <Head title="New user" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="New user"
                    description="The account is ready to use straight away; no email verification is needed."
                />

                <UserForm
                    form={UserController.store.form()}
                    roles={roles}
                    passwordRules={passwordRules}
                    submitLabel="Create user"
                    cancelHref={index.url()}
                />
            </div>
        </>
    );
}

CreateUser.layout = {
    breadcrumbs: [
        { title: 'Users', href: index() },
        { title: 'New user', href: create() },
    ],
};
