<?php

use App\Enums\Status;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

/**
 * The page components are built in a later phase, so their existence is not asserted.
 */
const PROJECT_PAGES_EXIST = false;

/**
 * @return array<string, mixed>
 */
function validProjectPayload(array $overrides = []): array
{
    return [
        'name' => 'Website redesign',
        'description' => 'Redesign the marketing website.',
        'due_date' => '2026-12-31',
        'status' => Status::InProgress->value,
        ...$overrides,
    ];
}

test('guests are redirected to the login page', function () {
    $this->get(route('projects.index'))->assertRedirect(route('login'));
});

describe('index', function () {
    test('every user sees all projects', function () {
        Project::factory()->count(3)->create();

        $this->actingAs(User::factory()->create())
            ->get(route('projects.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('projects/index', PROJECT_PAGES_EXIST)
                ->has('projects.data', 3)
                ->where('can.create', false));
    });

    test('admins are told they can create projects', function () {
        $this->actingAs(User::factory()->admin()->create())
            ->get(route('projects.index'))
            ->assertInertia(fn (Assert $page) => $page->where('can.create', true));
    });

    test('projects can be filtered by name and status', function () {
        Project::factory()->status(Status::Completed)->create(['name' => 'Mobile app']);
        Project::factory()->status(Status::NotStarted)->create(['name' => 'Mobile game']);
        Project::factory()->status(Status::Completed)->create(['name' => 'Website']);

        $this->actingAs(User::factory()->create())
            ->get(route('projects.index', ['search' => 'Mobile', 'status' => Status::Completed->value]))
            ->assertInertia(fn (Assert $page) => $page
                ->has('projects.data', 1)
                ->where('projects.data.0.name', 'Mobile app'));
    });
});

describe('show', function () {
    test('every user sees a project with its tasks', function () {
        $project = Project::factory()->create();
        Task::factory()->count(2)->for($project)->create();
        Task::factory()->create();

        $this->actingAs(User::factory()->create())
            ->get(route('projects.show', $project))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('projects/show', PROJECT_PAGES_EXIST)
                ->where('project.id', $project->id)
                ->has('tasks.data', 2)
                ->where('project.can.update', false));
    });
});

describe('store', function () {
    test('admins can create a project with an image', function () {
        Storage::fake('public');
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->post(route('projects.store'), validProjectPayload([
            'image' => UploadedFile::fake()->image('cover.jpg'),
        ]));

        $project = Project::sole();
        $response->assertSessionHasNoErrors()->assertRedirect(route('projects.show', $project));

        expect($project)
            ->name->toBe('Website redesign')
            ->status->toBe(Status::InProgress)
            ->due_date->toDateString()->toBe('2026-12-31')
            ->created_by->toBe($admin->id);
        Storage::disk('public')->assertExists($project->image_path);
    });

    test('regular users cannot create projects', function () {
        $this->actingAs(User::factory()->create())
            ->post(route('projects.store'), validProjectPayload())
            ->assertForbidden();

        $this->assertDatabaseEmpty('projects');
    });

    test('regular users cannot open the create form', function () {
        $this->actingAs(User::factory()->create())
            ->get(route('projects.create'))
            ->assertForbidden();
    });

    test('name and status are required', function () {
        $this->actingAs(User::factory()->admin()->create())
            ->post(route('projects.store'), [])
            ->assertSessionHasErrors(['name', 'status']);
    });

    test('rejects invalid input', function (array $payload, string $field) {
        $this->actingAs(User::factory()->admin()->create())
            ->post(route('projects.store'), validProjectPayload($payload))
            ->assertSessionHasErrors($field);

        $this->assertDatabaseEmpty('projects');
    })->with([
        'unknown status' => [['status' => 'archived'], 'status'],
        'invalid due date' => [['due_date' => 'not-a-date'], 'due_date'],
        'image that is not an image' => [['image' => UploadedFile::fake()->create('notes.pdf', 10, 'application/pdf')], 'image'],
        'image larger than 2 MB' => [['image' => UploadedFile::fake()->image('big.jpg')->size(3000)], 'image'],
    ]);
});

describe('update', function () {
    test('admins can update a project and replace its image', function () {
        Storage::fake('public');
        $oldImage = UploadedFile::fake()->image('old.jpg')->store('projects', 'public');
        $project = Project::factory()->create(['image_path' => $oldImage]);

        $this->actingAs(User::factory()->admin()->create())
            ->put(route('projects.update', $project), validProjectPayload([
                'name' => 'Renamed',
                'status' => Status::Completed->value,
                'image' => UploadedFile::fake()->image('new.png'),
            ]))
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('projects.show', $project));

        $project->refresh();
        expect($project->name)->toBe('Renamed')
            ->and($project->status)->toBe(Status::Completed)
            ->and($project->image_path)->not->toBe($oldImage);
        Storage::disk('public')->assertMissing($oldImage);
        Storage::disk('public')->assertExists($project->image_path);
    });

    test('admins can remove the image of a project', function () {
        Storage::fake('public');
        $image = UploadedFile::fake()->image('cover.jpg')->store('projects', 'public');
        $project = Project::factory()->create(['image_path' => $image]);

        $this->actingAs(User::factory()->admin()->create())
            ->put(route('projects.update', $project), validProjectPayload(['remove_image' => true]))
            ->assertSessionHasNoErrors();

        expect($project->refresh()->image_path)->toBeNull();
        Storage::disk('public')->assertMissing($image);
    });

    test('keeps the image when no new image is sent', function () {
        Storage::fake('public');
        $image = UploadedFile::fake()->image('cover.jpg')->store('projects', 'public');
        $project = Project::factory()->create(['image_path' => $image]);

        $this->actingAs(User::factory()->admin()->create())
            ->put(route('projects.update', $project), validProjectPayload())
            ->assertSessionHasNoErrors();

        expect($project->refresh()->image_path)->toBe($image);
        Storage::disk('public')->assertExists($image);
    });

    test('regular users cannot update projects', function () {
        $project = Project::factory()->create(['name' => 'Original']);

        $this->actingAs(User::factory()->create())
            ->put(route('projects.update', $project), validProjectPayload())
            ->assertForbidden();

        expect($project->refresh()->name)->toBe('Original');
    });
});

describe('destroy', function () {
    test('admins can delete a project together with its tasks and images', function () {
        Storage::fake('public');
        $projectImage = UploadedFile::fake()->image('project.jpg')->store('projects', 'public');
        $taskImage = UploadedFile::fake()->image('task.jpg')->store('tasks', 'public');
        $project = Project::factory()->create(['image_path' => $projectImage]);
        $task = Task::factory()->for($project)->create(['image_path' => $taskImage]);

        $this->actingAs(User::factory()->admin()->create())
            ->delete(route('projects.destroy', $project))
            ->assertRedirect(route('projects.index'));

        $this->assertModelMissing($project);
        $this->assertModelMissing($task);
        Storage::disk('public')->assertMissing([$projectImage, $taskImage]);
    });

    test('regular users cannot delete projects', function () {
        $project = Project::factory()->create();

        $this->actingAs(User::factory()->create())
            ->delete(route('projects.destroy', $project))
            ->assertForbidden();

        $this->assertModelExists($project);
    });
});
