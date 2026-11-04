<?php

use App\Enums\UserRole;
use App\Models\Task;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Fortify\Features;

/**
 * The page components are built in a later phase, so their existence is not asserted.
 */
const USER_PAGES_EXIST = false;

test('regular users cannot manage users', function (string $method, string $routeName, bool $needsUser) {
    $target = User::factory()->create();
    $parameters = $needsUser ? [$target] : [];

    $this->actingAs(User::factory()->create())
        ->{$method}(route($routeName, $parameters), [
            'name' => 'Changed',
            'email' => 'changed@example.com',
            'role' => UserRole::Admin->value,
        ])
        ->assertForbidden();

    expect($target->refresh())
        ->name->not->toBe('Changed')
        ->role->toBe(UserRole::User);
})->with([
    'list users' => ['get', 'users.index', false],
    'open create form' => ['get', 'users.create', false],
    'create a user' => ['post', 'users.store', false],
    'open edit form' => ['get', 'users.edit', true],
    'update a user' => ['put', 'users.update', true],
    'delete a user' => ['delete', 'users.destroy', true],
]);

test('newly registered users get the user role', function () {
    $this->post(route('register.store'), [
        'name' => 'New Person',
        'email' => 'new@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    expect(User::sole()->role)->toBe(UserRole::User);
})->skip(fn () => ! Features::enabled(Features::registration()), 'Registration is disabled.');

describe('index', function () {
    test('admins can list and search users', function () {
        $admin = User::factory()->admin()->create(['name' => 'Admin']);
        User::factory()->create(['name' => 'Nino Beridze']);
        User::factory()->create(['name' => 'Giorgi Kapanadze']);

        $this->actingAs($admin)
            ->get(route('users.index', ['search' => 'Nino']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('users/index', USER_PAGES_EXIST)
                ->has('users.data', 1)
                ->where('users.data.0.name', 'Nino Beridze')
                ->has('roles', count(UserRole::cases())));
    });
});

describe('store', function () {
    test('admins can create a verified user with a role', function () {
        $this->actingAs(User::factory()->admin()->create())
            ->post(route('users.store'), [
                'name' => 'New Admin',
                'email' => 'new-admin@example.com',
                'password' => 'password',
                'password_confirmation' => 'password',
                'role' => UserRole::Admin->value,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('users.index'));

        $user = User::firstWhere('email', 'new-admin@example.com');
        expect($user)
            ->name->toBe('New Admin')
            ->role->toBe(UserRole::Admin)
            ->email_verified_at->not->toBeNull()
            ->and(Hash::check('password', $user->password))->toBeTrue();
    });

    test('rejects invalid input', function (array $payload, string $field) {
        User::factory()->create(['email' => 'taken@example.com']);

        $this->actingAs(User::factory()->admin()->create())
            ->post(route('users.store'), [
                'name' => 'Someone',
                'email' => 'someone@example.com',
                'password' => 'password',
                'password_confirmation' => 'password',
                'role' => UserRole::User->value,
                ...$payload,
            ])
            ->assertSessionHasErrors($field);

        expect(User::where('name', 'Someone')->exists())->toBeFalse();
    })->with([
        'duplicate email' => [['email' => 'taken@example.com'], 'email'],
        'unknown role' => [['role' => 'owner'], 'role'],
        'unconfirmed password' => [['password_confirmation' => 'different'], 'password'],
    ]);
});

describe('update', function () {
    test('admins can change the details and role of a user', function () {
        $user = User::factory()->create();
        $originalPassword = $user->password;

        $this->actingAs(User::factory()->admin()->create())
            ->put(route('users.update', $user), [
                'name' => 'Promoted',
                'email' => 'promoted@example.com',
                'role' => UserRole::Admin->value,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('users.index'));

        expect($user->refresh())
            ->name->toBe('Promoted')
            ->email->toBe('promoted@example.com')
            ->role->toBe(UserRole::Admin)
            ->password->toBe($originalPassword);
    });

    test('admins can reset the password of a user', function () {
        $user = User::factory()->create();

        $this->actingAs(User::factory()->admin()->create())
            ->put(route('users.update', $user), [
                'name' => $user->name,
                'email' => $user->email,
                'role' => UserRole::User->value,
                'password' => 'new-password',
                'password_confirmation' => 'new-password',
            ])
            ->assertSessionHasNoErrors();

        expect(Hash::check('new-password', $user->refresh()->password))->toBeTrue();
    });

    test('admins cannot change their own role', function () {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->put(route('users.update', $admin), [
                'name' => $admin->name,
                'email' => $admin->email,
                'role' => UserRole::User->value,
            ])
            ->assertSessionHasErrors(['role' => 'You cannot change your own role.']);

        expect($admin->refresh()->role)->toBe(UserRole::Admin);
    });

    test('admins can update their own details while keeping their role', function () {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->put(route('users.update', $admin), [
                'name' => 'Renamed Admin',
                'email' => $admin->email,
                'role' => UserRole::Admin->value,
            ])
            ->assertSessionHasNoErrors();

        expect($admin->refresh()->name)->toBe('Renamed Admin');
    });
});

describe('destroy', function () {
    test('admins can delete a user while keeping their tasks', function () {
        $user = User::factory()->create();
        $createdTask = Task::factory()->createdBy($user)->create();
        $assignedTask = Task::factory()->assignedTo($user)->create();

        $this->actingAs(User::factory()->admin()->create())
            ->delete(route('users.destroy', $user))
            ->assertRedirect(route('users.index'));

        $this->assertModelMissing($user);
        expect($createdTask->refresh()->created_by)->toBeNull()
            ->and($assignedTask->refresh()->assigned_user_id)->toBeNull();
    });

    test('admins cannot delete themselves', function () {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->delete(route('users.destroy', $admin))
            ->assertForbidden();

        $this->assertModelExists($admin);
    });
});
