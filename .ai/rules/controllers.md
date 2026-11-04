---
paths:
  - 'app/Http/Controllers/**'
---

# Controllers

## Authorize with the #[Authorize] attribute
Authorize controller actions with `Illuminate\Routing\Attributes\Controllers\Authorize` on the method, e.g. `#[Authorize('update', 'project')]` or `#[Authorize('create', Project::class)]`, not with `Gate::authorize()` in the body or `authorize()` in form requests.

## Inertia resource controllers
Controllers query Eloquent directly (no repository or service layer). Pages render as `{resource}/{action}` with models passed through API resources. Lists use the model's `filter()` scope, `->paginate(10)->withQueryString()`, and also send back `filters` and select options (`Status::options()`, `UserRole::options()`, `*SummaryResource` collections).

## Flash a toast after every write
After store/update/destroy, call `Inertia::flash('toast', ['type' => 'success', 'message' => __('...')])` and return a redirect to a named route.
