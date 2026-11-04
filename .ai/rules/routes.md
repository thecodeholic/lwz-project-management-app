---
paths:
  - 'routes/**'
---

# Routes

## Pages with data get a controller
Use `Route::inertia()` only for pages that need no server data. When a page needs data, route it to a controller. A single-page controller is invokable, e.g. `Route::get('dashboard', DashboardController::class)`. App pages sit inside the `auth` + `verified` group.
