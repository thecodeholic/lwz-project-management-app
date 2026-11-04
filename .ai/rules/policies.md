---
paths:
  - 'app/Policies/**'
---

# Policies

## Permission matrix
Everyone sees all projects and tasks. Only admins create, update or delete projects and manage users (create, edit, delete, role). Any user creates tasks; only the task's creator or an admin updates or deletes it. Whoever may create or update a task may also set its assignee (at most one user) — there is no separate "assign" ability. Admins cannot change their own role or delete their own account through user management.

## All permissions live in policies
Express every permission as a policy ability (ProjectPolicy, TaskPolicy, UserPolicy). Never check roles inline in controllers, requests or the frontend; use `$user->can(...)` / `#[Authorize]`, and `User::isAdmin()` only inside policies.
