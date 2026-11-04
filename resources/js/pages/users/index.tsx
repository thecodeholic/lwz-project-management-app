import { Head, Link } from '@inertiajs/react';
import { Pencil, Plus, Trash2, Users } from 'lucide-react';
import UserController from '@/actions/App/Http/Controllers/UserController';
import DeleteDialog from '@/components/delete-dialog';
import EmptyState from '@/components/empty-state';
import ListToolbar from '@/components/list-toolbar';
import PageHeader from '@/components/page-header';
import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useListFilters } from '@/hooks/use-list-filters';
import { formatDate } from '@/lib/format';
import { create, edit, index } from '@/routes/users';
import type { Filters, ManagedUser, Option, Paginated, Role } from '@/types';

export default function UsersIndex({
    users,
    filters,
    roles,
}: {
    users: Paginated<ManagedUser>;
    filters: Filters;
    roles: Option<Role>[];
}) {
    const listFilters = useListFilters(index.url(), filters, [
        'users',
        'filters',
    ]);

    return (
        <>
            <Head title="Users" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Users"
                    description="Manage accounts and their roles."
                    actions={
                        <Button asChild>
                            <Link href={create()}>
                                <Plus />
                                New user
                            </Link>
                        </Button>
                    }
                />

                <ListToolbar
                    listFilters={listFilters}
                    searchPlaceholder="Search by name or email…"
                    selects={[{ key: 'role', label: 'Roles', options: roles }]}
                />

                {users.data.length === 0 ? (
                    <EmptyState icon={Users} title="No matching users" />
                ) : (
                    <div className="overflow-x-auto rounded-xl border">
                        <table className="w-full min-w-[560px] text-sm">
                            <thead className="bg-muted/50 text-left text-xs text-muted-foreground uppercase">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Name
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Role
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Joined
                                    </th>
                                    <th className="px-4 py-3">
                                        <span className="sr-only">Actions</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {users.data.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="hover:bg-muted/30"
                                    >
                                        <td className="px-4 py-3">
                                            <div className="font-medium">
                                                {user.name}
                                            </div>
                                            <div className="text-muted-foreground">
                                                {user.email}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge
                                                variant={
                                                    user.role === 'admin'
                                                        ? 'default'
                                                        : 'secondary'
                                                }
                                            >
                                                {user.role_label}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {formatDate(user.created_at)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end">
                                                {user.can.update && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        asChild
                                                    >
                                                        <Link
                                                            href={edit(user.id)}
                                                            aria-label={`Edit ${user.name}`}
                                                        >
                                                            <Pencil />
                                                        </Link>
                                                    </Button>
                                                )}
                                                {user.can.delete && (
                                                    <DeleteDialog
                                                        form={UserController.destroy.form(
                                                            user.id,
                                                        )}
                                                        title={`Delete ${user.name}?`}
                                                        description="The account will be permanently deleted. Their tasks are kept but become unassigned."
                                                        trigger={
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                aria-label={`Delete ${user.name}`}
                                                            >
                                                                <Trash2 />
                                                            </Button>
                                                        }
                                                    />
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <Pagination meta={users.meta} only={['users']} />
            </div>
        </>
    );
}

UsersIndex.layout = {
    breadcrumbs: [{ title: 'Users', href: index() }],
};
