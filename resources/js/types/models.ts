export type Status = 'not_started' | 'in_progress' | 'completed';

export type Role = 'admin' | 'user';

export type Option<TValue extends string = string> = {
    value: TValue;
    label: string;
};

export type ModelPermissions = {
    update: boolean;
    delete: boolean;
};

export type UserSummary = {
    id: number;
    name: string;
};

export type ProjectSummary = {
    id: number;
    name: string;
};

export type Project = {
    id: number;
    name: string;
    description: string | null;
    image_url: string | null;
    due_date: string | null;
    status: Status;
    status_label: string;
    tasks_count?: number;
    creator?: UserSummary | null;
    created_at: string;
    updated_at: string;
    can: ModelPermissions;
};

export type Task = {
    id: number;
    project_id: number;
    name: string;
    description: string | null;
    image_url: string | null;
    due_date: string | null;
    status: Status;
    status_label: string;
    assigned_user_id: number | null;
    created_by: number | null;
    project?: ProjectSummary;
    assignee?: UserSummary | null;
    creator?: UserSummary | null;
    created_at: string;
    updated_at: string;
    can: ModelPermissions;
};

export type StatusStat = {
    status: Status;
    label: string;
    mine: number;
    total: number;
};

export type ManagedUser = {
    id: number;
    name: string;
    email: string;
    role: Role;
    role_label: string;
    email_verified_at: string | null;
    created_at: string;
    can: ModelPermissions & { change_role: boolean };
};

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type Paginated<T> = {
    data: T[];
    links: {
        first: string | null;
        last: string | null;
        prev: string | null;
        next: string | null;
    };
    meta: {
        current_page: number;
        from: number | null;
        last_page: number;
        links: PaginationLink[];
        per_page: number;
        to: number | null;
        total: number;
    };
};

/**
 * Query string filters exactly as the server echoes them back.
 */
export type Filters = Partial<Record<string, string>>;
