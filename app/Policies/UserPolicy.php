<?php

namespace App\Policies;

use App\Models\User;

/**
 * Authorizes the administration of user accounts.
 */
class UserPolicy
{
    /**
     * Determine whether the user can list and manage users.
     */
    public function viewAny(User $user): bool
    {
        return $user->isAdmin();
    }

    /**
     * Determine whether the user can create users.
     */
    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    /**
     * Determine whether the user can update the given user.
     */
    public function update(User $user, User $model): bool
    {
        return $user->isAdmin();
    }

    /**
     * Determine whether the user can change the role of the given user.
     *
     * Admins cannot change their own role, so they cannot lock themselves out.
     */
    public function changeRole(User $user, User $model): bool
    {
        return $user->isAdmin() && $user->isNot($model);
    }

    /**
     * Determine whether the user can delete the given user.
     *
     * Admins delete their own account from the profile settings instead.
     */
    public function delete(User $user, User $model): bool
    {
        return $user->isAdmin() && $user->isNot($model);
    }
}
