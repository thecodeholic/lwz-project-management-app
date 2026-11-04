---
paths:
  - 'app/Concerns/**'
---

# Concerns

## Images through the HasImage trait
Models with an image use the `App\Concerns\HasImage` trait: an `image_path` column on the public disk, `syncImage($file, $shouldRemove)` before `save()`, an `image_url` accessor, and automatic file deletion when the model is deleted. When a parent cascades deletes in the database, delete the children's image files in the parent's `deleting` event.
