---
paths:
  - 'resources/js/pages/**'
---

# Pages

## Permission matrix
Everyone sees all projects and tasks. Only admins create, update or delete projects and manage users (create, edit, delete, role). Any user creates tasks; only the task's creator or an admin updates or deletes it. Whoever may create or update a task may also set its assignee (at most one user) — there is no separate "assign" ability. Admins cannot change their own role or delete their own account through user management.

## Page structure
Pages live at `resources/js/pages/{resource}/{index,show,create,edit}.tsx`. Wrap content in `<div className="flex flex-1 flex-col gap-6 p-4 md:p-6">` with a `PageHeader`. Set static breadcrumbs with `Page.layout = { breadcrumbs }`; set breadcrumbs that depend on props with `setLayoutProps({ breadcrumbs })` in the component body.

## List pages
List pages use `useListFilters(index.url(), filters, [listProp, 'filters'])` with `ListToolbar` (debounced search plus select filters kept in the query string), `EmptyState` when there are no rows, and `Pagination` with `only={[listProp]}`.

## Permission-driven UI
Show an action only when the record's `can` flag, the page's `can` prop, or the shared `auth.can` flag allows it. Never derive permissions from the user's role on the client.
