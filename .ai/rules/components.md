---
paths:
  - 'resources/js/components/**'
---

# Components

## Reuse the shared building blocks
Before writing UI, reuse PageHeader, ListToolbar, Pagination, EmptyState, FormField, SelectField, ImageInput, DeleteDialog, StatusBadge, DueDate and DetailItem. Domain components live in `components/{resource}/` (e.g. project-form, task-form, task-table, user-form), and create and edit share one form component. Hide redundant columns with props instead of forking a component: `TaskTable` takes `showProject` and `showAssignee`.

## Forms
Forms use the Inertia `<Form {...Controller.action.form(id)}>` component with uncontrolled inputs (`defaultValue`). Selects inside forms use `SelectField`, which submits through a hidden input and can send an empty value (null). Update forms with files stay POST with the Wayfinder `_method` spoofing that `.form()` adds. Deletes go through `DeleteDialog` with `Controller.destroy.form(id)`.
