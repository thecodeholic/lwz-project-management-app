---
paths:
  - 'database/**'
---

# Database

## Schema conventions
Status and role columns are indexed strings with the enum value as default, not database enums. Tasks cascade-delete with their project; user references (`created_by`, `assigned_user_id`) are `nullOnDelete` so deleting a user keeps their tasks.

## Factories and seed accounts
Use the factory states `UserFactory::admin()`, `TaskFactory::createdBy($user)` / `assignedTo($user)` and `ProjectFactory::status($status)` instead of raw attributes. The seeder creates admin@example.com (admin) and test@example.com (user), both with the password "password".
