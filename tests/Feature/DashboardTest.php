<?php

use App\Enums\Status;
use App\Models\Task;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk()->assertInertia(fn (Assert $page) => $page->component('dashboard'));
});

test('stats count tasks per status, overall and assigned to the user', function () {
    $user = User::factory()->create();
    $other = User::factory()->create();

    Task::factory()->count(2)->assignedTo($user)->create(['status' => Status::NotStarted]);
    Task::factory()->assignedTo($other)->create(['status' => Status::NotStarted]);
    Task::factory()->create(['status' => Status::NotStarted]);
    Task::factory()->assignedTo($user)->create(['status' => Status::Completed]);
    Task::factory()->count(2)->assignedTo($other)->create(['status' => Status::Completed]);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('stats', [
                ['status' => 'not_started', 'label' => 'Not started', 'mine' => 2, 'total' => 4],
                ['status' => 'in_progress', 'label' => 'In progress', 'mine' => 0, 'total' => 0],
                ['status' => 'completed', 'label' => 'Completed', 'mine' => 1, 'total' => 3],
            ]));
});

test('the table lists only unfinished tasks assigned to the user, soonest due first', function () {
    $user = User::factory()->create();

    $noDueDate = Task::factory()->assignedTo($user)->create(['status' => Status::NotStarted, 'due_date' => null]);
    $later = Task::factory()->assignedTo($user)->create(['status' => Status::InProgress, 'due_date' => '2026-12-20']);
    $sooner = Task::factory()->assignedTo($user)->create(['status' => Status::NotStarted, 'due_date' => '2026-11-10']);
    Task::factory()->assignedTo($user)->create(['status' => Status::Completed]);
    Task::factory()->assignedTo(User::factory()->create())->create(['status' => Status::InProgress]);
    Task::factory()->create(['status' => Status::NotStarted]);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->has('tasks.data', 3)
            ->where('tasks.data.0.id', $sooner->id)
            ->where('tasks.data.1.id', $later->id)
            ->where('tasks.data.2.id', $noDueDate->id)
            ->has('tasks.data.0.project'));
});
