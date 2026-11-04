---
paths:
  - 'app/Http/Middleware/**'
---

# Middleware

## Shared permission flags
App-wide permissions the UI needs (navigation, global buttons) are shared from HandleInertiaRequests as `auth.can.*` (e.g. `create_project`, `manage_users`). Add new global flags there, computed from policies.
