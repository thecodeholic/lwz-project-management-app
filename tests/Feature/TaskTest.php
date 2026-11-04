<?php

use App\Enums\Status;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

/**
 * @return array<string, mixed>
 */
function validTaskPayload(Project $project, array $overrides = []): array
{
    return [
        'project_id' => $project->id,
        'name' => 'Write the copy',
        'description' => 'Write the homepage copy.',
        'due_date' => '2026-12-01',
        'status' => Status::NotStarted->value,
        ...$overrides,
    ];
}

test('guests are redirected to the login page', function () {
    $this->get(route('tasks.index'))->assertRedirect(route('login'));
});

describe('index', function () {
    test('every user sees all tasks', function () {
        $user = User::factory()->create();
        Task::factory()->count(2)->create();
        Task::factory()->createdBy($user)->create();

        $this->actingAs($user)
            ->get(route('tasks.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tasks/index')
                ->has('tasks.data', 3)
                ->where('can.create', true));
    });

    test('tasks can be filtered by project and assignee', function () {
        $project = Project::factory()->create();
        $assignee = User::factory()->create();
        $match = Task::factory()->for($project)->assignedTo($assignee)->create();
        Task::factory()->for($project)->create();
        Task::factory()->assignedTo($assignee)->create();

        $this->actingAs(User::factory()->create())
            ->get(route('tasks.index', ['project_id' => $project->id, 'assigned_user_id' => $assignee->id]))
            ->assertInertia(fn (Assert $page) => $page
                ->has('tasks.data', 1)
                ->where('tasks.data.0.id', $match->id));
    });
});

describe('board', function () {
    test('every user sees all tasks with the board options', function () {
        $user = User::factory()->create();
        Task::factory()->count(2)->create();
        Task::factory()->createdBy($user)->create();

        $this->actingAs($user)
            ->get(route('tasks.board'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tasks/board')
                ->has('tasks', 3)
                ->has('statuses', 3)
                ->has('projects', 3)
                ->where('can.create', true));
    });

    test('tasks can be filtered by project and assignee', function () {
        $project = Project::factory()->create();
        $assignee = User::factory()->create();
        $match = Task::factory()->for($project)->assignedTo($assignee)->create();
        Task::factory()->for($project)->create();
        Task::factory()->assignedTo($assignee)->create();

        $this->actingAs(User::factory()->create())
            ->get(route('tasks.board', ['project_id' => $project->id, 'assigned_user_id' => $assignee->id]))
            ->assertInertia(fn (Assert $page) => $page
                ->has('tasks', 1)
                ->where('tasks.0.id', $match->id));
    });
});

describe('show', function () {
    test('every user sees any task with its permissions', function () {
        $task = Task::factory()->create();

        $this->actingAs(User::factory()->create())
            ->get(route('tasks.show', $task))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tasks/show')
                ->where('task.id', $task->id)
                ->where('task.project.id', $task->project_id)
                ->where('task.can.update', false)
                ->where('task.can.delete', false));
    });
});

describe('create', function () {
    test('regular users receive the users they can assign the task to', function () {
        User::factory()->create();

        $this->actingAs(User::factory()->create())
            ->get(route('tasks.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tasks/create')
                ->has('users', 2));
    });
});

describe('store', function () {
    test('regular users can create a task in a project', function () {
        Storage::fake('public');
        $user = User::factory()->create();
        $project = Project::factory()->create();

        $response = $this->actingAs($user)->post(route('tasks.store'), validTaskPayload($project, [
            'image' => UploadedFile::fake()->image('sketch.png'),
        ]));

        $task = Task::sole();
        $response->assertSessionHasNoErrors()->assertRedirect(route('tasks.show', $task));

        expect($task)
            ->project_id->toBe($project->id)
            ->name->toBe('Write the copy')
            ->created_by->toBe($user->id)
            ->assigned_user_id->toBeNull();
        Storage::disk('public')->assertExists($task->image_path);
    });

    test('regular users can assign another user to a task they create', function () {
        $assignee = User::factory()->create();

        $this->actingAs(User::factory()->create())
            ->post(route('tasks.store'), validTaskPayload(Project::factory()->create(), [
                'assigned_user_id' => $assignee->id,
            ]))
            ->assertSessionHasNoErrors();

        expect(Task::sole()->assigned_user_id)->toBe($assignee->id);
    });

    test('admins can create an assigned task', function () {
        $assignee = User::factory()->create();

        $this->actingAs(User::factory()->admin()->create())
            ->post(route('tasks.store'), validTaskPayload(Project::factory()->create(), [
                'assigned_user_id' => $assignee->id,
            ]))
            ->assertSessionHasNoErrors();

        expect(Task::sole()->assigned_user_id)->toBe($assignee->id);
    });

    test('project, name and status are required', function () {
        $this->actingAs(User::factory()->create())
            ->post(route('tasks.store'), [])
            ->assertSessionHasErrors(['project_id', 'name', 'status']);
    });

    test('rejects invalid references', function (array $payload, string $field) {
        $this->actingAs(User::factory()->admin()->create())
            ->post(route('tasks.store'), validTaskPayload(Project::factory()->create(), $payload))
            ->assertSessionHasErrors($field);

        $this->assertDatabaseEmpty('tasks');
    })->with([
        'missing project' => [['project_id' => 999], 'project_id'],
        'missing assignee' => [['assigned_user_id' => 999], 'assigned_user_id'],
        'unknown status' => [['status' => 'done'], 'status'],
    ]);
});

describe('update', function () {
    test('regular users can update their own task', function () {
        $user = User::factory()->create();
        $task = Task::factory()->createdBy($user)->create();

        $this->actingAs($user)
            ->put(route('tasks.update', $task), validTaskPayload($task->project, [
                'name' => 'Renamed',
                'status' => Status::Completed->value,
            ]))
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('tasks.show', $task));

        expect($task->refresh())
            ->name->toBe('Renamed')
            ->status->toBe(Status::Completed);
    });

    test('updating from the board returns to the board with its filters', function () {
        $user = User::factory()->create();
        $task = Task::factory()->createdBy($user)->create();
        $boardUrl = route('tasks.board', ['project_id' => $task->project_id]);

        $this->actingAs($user)
            ->from($boardUrl)
            ->put(route('tasks.update', ['task' => $task, 'from' => 'board']), validTaskPayload($task->project, [
                'status' => Status::InProgress->value,
            ]))
            ->assertSessionHasNoErrors()
            ->assertRedirect($boardUrl);

        expect($task->refresh()->status)->toBe(Status::InProgress);
    });

    test('regular users cannot update a task created by someone else', function () {
        $task = Task::factory()->create(['name' => 'Original']);

        $this->actingAs(User::factory()->create())
            ->put(route('tasks.update', $task), validTaskPayload($task->project))
            ->assertForbidden();

        expect($task->refresh()->name)->toBe('Original');
    });

    test('regular users cannot open the edit form of a task created by someone else', function () {
        $this->actingAs(User::factory()->create())
            ->get(route('tasks.edit', Task::factory()->create()))
            ->assertForbidden();
    });

    test('regular users can assign another user to their own task', function () {
        $user = User::factory()->create();
        $task = Task::factory()->createdBy($user)->create();
        $assignee = User::factory()->create();

        $this->actingAs($user)
            ->put(route('tasks.update', $task), validTaskPayload($task->project, [
                'assigned_user_id' => $assignee->id,
            ]))
            ->assertSessionHasNoErrors();

        expect($task->refresh()->assigned_user_id)->toBe($assignee->id);
    });

    test('admins can update any task and reassign it', function () {
        $task = Task::factory()->assignedTo(User::factory()->create())->create();
        $newAssignee = User::factory()->create();

        $this->actingAs(User::factory()->admin()->create())
            ->put(route('tasks.update', $task), validTaskPayload($task->project, [
                'name' => 'Renamed by admin',
                'assigned_user_id' => $newAssignee->id,
            ]))
            ->assertSessionHasNoErrors();

        expect($task->refresh())
            ->name->toBe('Renamed by admin')
            ->assigned_user_id->toBe($newAssignee->id);
    });

    test('admins can unassign a task', function () {
        $task = Task::factory()->assignedTo(User::factory()->create())->create();

        $this->actingAs(User::factory()->admin()->create())
            ->put(route('tasks.update', $task), validTaskPayload($task->project, ['assigned_user_id' => null]))
            ->assertSessionHasNoErrors();

        expect($task->refresh()->assigned_user_id)->toBeNull();
    });

    test('keeps the assignee when the field is not sent', function () {
        $assignee = User::factory()->create();
        $task = Task::factory()->assignedTo($assignee)->create();

        $this->actingAs(User::factory()->admin()->create())
            ->put(route('tasks.update', $task), validTaskPayload($task->project))
            ->assertSessionHasNoErrors();

        expect($task->refresh()->assigned_user_id)->toBe($assignee->id);
    });

    test('a task can be moved to another project', function () {
        $user = User::factory()->create();
        $task = Task::factory()->createdBy($user)->create();
        $otherProject = Project::factory()->create();

        $this->actingAs($user)
            ->put(route('tasks.update', $task), validTaskPayload($otherProject))
            ->assertSessionHasNoErrors();

        expect($task->refresh()->project_id)->toBe($otherProject->id);
    });
});

describe('destroy', function () {
    test('regular users can delete their own task and its image', function () {
        Storage::fake('public');
        $user = User::factory()->create();
        $image = UploadedFile::fake()->image('task.jpg')->store('tasks', 'public');
        $task = Task::factory()->createdBy($user)->create(['image_path' => $image]);

        $this->actingAs($user)
            ->delete(route('tasks.destroy', $task))
            ->assertRedirect(route('projects.show', $task->project_id));

        $this->assertModelMissing($task);
        Storage::disk('public')->assertMissing($image);
    });

    test('regular users cannot delete a task created by someone else', function () {
        $task = Task::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('tasks.destroy', $task))
            ->assertForbidden();

        $this->assertModelExists($task);
    });

    test('admins can delete any task', function () {
        $task = Task::factory()->create();

        $this->actingAs(User::factory()->admin()->create())
            ->delete(route('tasks.destroy', $task))
            ->assertRedirect();

        $this->assertModelMissing($task);
    });
});
