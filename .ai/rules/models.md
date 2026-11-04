---
paths:
  - 'app/Models/**'
---

# Models

## Model conventions
Declare mass assignment with the `#[Fillable([...])]` attribute. Keep ownership and privilege columns (`created_by`, `role`, `email_verified_at`) out of fillable and set them explicitly. List filtering goes through a `scopeFilter(Builder $query, array $filters)` scope that reads optional keys such as `search` and `status`.

## Enums for status and role
Projects and tasks share the string-backed `App\Enums\Status` enum; roles use `App\Enums\UserRole`. Enums expose `label()` and a static `options()` returning value/label pairs. Cast columns to the enum.

## Images through the HasImage trait
Models with an image use the `App\Concerns\HasImage` trait: an `image_path` column on the public disk, `syncImage($file, $shouldRemove)` before `save()`, an `image_url` accessor, and automatic file deletion when the model is deleted. When a parent cascades deletes in the database, delete the children's image files in the parent's `deleting` event.
