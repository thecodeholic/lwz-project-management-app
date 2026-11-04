---
paths:
  - 'app/Http/Resources/**'
---

# Resources

## Resources carry the permission flags the UI needs
Every model resource includes a `can` array (e.g. `update`, `delete`) computed from the policy for the current user. The frontend shows or hides actions only from these flags.

## Resource shape
Resources are not wrapped in `data` (JsonResource::withoutWrapping). Enums are sent as the value plus a `*_label`; due dates as `Y-m-d`; timestamps as ISO 8601. Related models are sent through `*SummaryResource` (id, name) with `whenLoaded`.
