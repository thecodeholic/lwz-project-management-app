---
paths:
  - 'tests/**'
---

# Tests

## Permission matrix
Everyone sees all projects and tasks. Only admins create, update or delete projects and manage users (create, edit, delete, role). Any user creates tasks; only the task's creator or an admin updates or deletes it. Whoever may create or update a task may also set its assignee (at most one user) — there is no separate "assign" ability. Admins cannot change their own role or delete their own account through user management.

## Feature test layout
Write a feature test file per resource (`tests/Feature/{Resource}Test.php`) using `test()` and one `describe()` per controller action. Use factory states, `Storage::fake('public')` for images, and datasets for invalid input. Assert both the response and the persisted state. `assertInertia` checks the real page component name.

## Cover both sides of every permission
For each permission rule, test the allowed role succeeding and one refused role getting 403 with nothing persisted.
