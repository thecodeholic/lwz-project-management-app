---
paths:
  - '**'
---

# General

## Local environment
The app runs on Laravel Herd at http://project-management-app.test. PHP is not on the Git Bash PATH: run php, artisan, composer, pint and phpstan through PowerShell. A leftover `public/hot` file without a running Vite server breaks page styling; remove it or run `npm run dev`. Never run `migrate:fresh` or wipe the local database without asking.

## Quality gate before finishing
Before finishing a change run: `vendor/bin/pint --dirty --format agent`, `php artisan test --compact`, `vendor/bin/phpstan analyse`, `npm run types:check`, `npm run check` and `npm run build`. All must pass.

## Working agreement
Work happens in phases. Read the existing code first, ask before starting when something is unclear, and end each phase with a short summary in Georgian: what was done and how to verify it.
