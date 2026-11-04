<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('the shared props tell the interface what the user may manage', function (bool $isAdmin) {
    $user = $isAdmin ? User::factory()->admin()->create() : User::factory()->create();

    $this->actingAs($user)
        ->get(route('projects.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('auth.can.create_project', $isAdmin)
            ->where('auth.can.manage_users', $isAdmin));
})->with([
    'admin' => [true],
    'regular user' => [false],
]);
