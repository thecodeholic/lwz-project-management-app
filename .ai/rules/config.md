---
paths:
  - 'config/**'
---

# Config

## Public storage URLs are host-relative
The public disk URL is `env('PUBLIC_STORAGE_URL', '/storage')`, not derived from APP_URL, because the app is served on the Herd domain while APP_URL is localhost:8000. Keep image URLs host-relative.
