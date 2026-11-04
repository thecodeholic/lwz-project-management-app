import { usePage } from '@inertiajs/react';
import {
    FolderKanban,
    LayoutGrid,
    ListTodo,
    SquareKanban,
    Users,
} from 'lucide-react';
import { dashboard } from '@/routes';
import { index as projectsIndex } from '@/routes/projects';
import { board as tasksBoard, index as tasksIndex } from '@/routes/tasks';
import { index as usersIndex } from '@/routes/users';
import type { NavItem } from '@/types';

/**
 * The main navigation, limited to the sections the current user may open.
 */
export function useMainNavItems(): NavItem[] {
    const { auth } = usePage().props;

    return [
        { title: 'Dashboard', href: dashboard(), icon: LayoutGrid },
        { title: 'Projects', href: projectsIndex(), icon: FolderKanban },
        { title: 'Tasks', href: tasksIndex(), icon: ListTodo },
        { title: 'Board', href: tasksBoard(), icon: SquareKanban },
        ...(auth.can.manage_users
            ? [{ title: 'Users', href: usersIndex(), icon: Users }]
            : []),
    ];
}
