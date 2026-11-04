---
paths:
  - 'app/Http/Requests/**'
---

# Requests

## One form request per resource, shared rules in traits
Use one FormRequest for both store and update (ProjectRequest, TaskRequest) unless the rules differ (StoreUserRequest / UpdateUserRequest). Put shared field rules in traits in app/Concerns (WorkItemValidationRules, ProfileValidationRules, PasswordValidationRules). Requests only validate; authorization stays on the controller.

## Image upload fields
Images are validated as `'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048']` plus `'remove_image' => ['sometimes', 'boolean']`, and are excluded from mass assignment (`safe()->except(['image', 'remove_image'])`).
