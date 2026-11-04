<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Http\Requests\Users\StoreUserRequest;
use App\Http\Requests\Users\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Attributes\Controllers\Authorize;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Lets administrators manage user accounts and roles.
 */
class UserController extends Controller
{
    /**
     * List all users.
     */
    #[Authorize('viewAny', User::class)]
    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'role']);

        $users = User::query()
            ->when($filters['search'] ?? null, fn ($query, string $search) => $query->where(
                fn ($query) => $query->whereLike('name', '%'.$search.'%')->orWhereLike('email', '%'.$search.'%'),
            ))
            ->when($filters['role'] ?? null, fn ($query, string $role) => $query->where('role', $role))
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('users/index', [
            'users' => UserResource::collection($users),
            'filters' => $filters,
            'roles' => UserRole::options(),
        ]);
    }

    /**
     * Show the form for creating a user.
     */
    #[Authorize('create', User::class)]
    public function create(): Response
    {
        return Inertia::render('users/create', [
            'roles' => UserRole::options(),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]);
    }

    /**
     * Store a newly created user.
     *
     * Accounts created by an administrator are considered verified.
     */
    #[Authorize('create', User::class)]
    public function store(StoreUserRequest $request): RedirectResponse
    {
        $user = new User($request->safe()->only(['name', 'email', 'password']));
        $user->role = $request->enum('role', UserRole::class);
        $user->forceFill(['email_verified_at' => now()])->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('User created.')]);

        return to_route('users.index');
    }

    /**
     * Show the form for editing a user.
     */
    #[Authorize('update', 'user')]
    public function edit(User $user): Response
    {
        return Inertia::render('users/edit', [
            'user' => UserResource::make($user),
            'roles' => UserRole::options(),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]);
    }

    /**
     * Update a user.
     */
    #[Authorize('update', 'user')]
    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        $user->fill($request->safe()->only(['name', 'email']));
        $user->role = $request->enum('role', UserRole::class);

        if ($request->filled('password')) {
            $user->password = $request->validated('password');
        }

        $user->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('User updated.')]);

        return to_route('users.index');
    }

    /**
     * Delete a user.
     *
     * Their tasks are kept; the creator and assignee references are cleared.
     */
    #[Authorize('delete', 'user')]
    public function destroy(User $user): RedirectResponse
    {
        $user->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('User deleted.')]);

        return to_route('users.index');
    }
}
