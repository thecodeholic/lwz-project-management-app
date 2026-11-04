<?php

namespace App\Http\Controllers;

use App\Enums\Status;
use App\Http\Requests\Tasks\TaskRequest;
use App\Http\Resources\ProjectSummaryResource;
use App\Http\Resources\TaskResource;
use App\Http\Resources\UserSummaryResource;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Routing\Attributes\Controllers\Authorize;
use Inertia\Inertia;
use Inertia\Response;

class TaskController extends Controller
{
    /**
     * List all tasks.
     */
    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'status', 'project_id', 'assigned_user_id']);

        $tasks = Task::query()
            ->filter($filters)
            ->with(['project', 'assignee', 'creator'])
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('tasks/index', [
            'tasks' => TaskResource::collection($tasks),
            'filters' => $filters,
            'statuses' => Status::options(),
            'projects' => $this->projectOptions(),
            'users' => $this->userOptions(),
            'can' => [
                'create' => $request->user()->can('create', Task::class),
            ],
        ]);
    }

    /**
     * Show the form for creating a task.
     */
    #[Authorize('create', Task::class)]
    public function create(Request $request): Response
    {
        return Inertia::render('tasks/create', [
            'projectId' => $request->integer('project_id') ?: null,
            ...$this->formOptions($request),
        ]);
    }

    /**
     * Store a newly created task.
     */
    #[Authorize('create', Task::class)]
    public function store(TaskRequest $request): RedirectResponse
    {
        $task = new Task($request->safe()->except(['image', 'remove_image', 'assigned_user_id']));
        $task->created_by = $request->user()->id;

        if ($request->canAssign()) {
            $task->assigned_user_id = $request->validated('assigned_user_id');
        }

        $task->syncImage($request->file('image'));
        $task->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Task created.')]);

        return to_route('tasks.show', $task);
    }

    /**
     * Show a task.
     */
    public function show(Task $task): Response
    {
        return Inertia::render('tasks/show', [
            'task' => TaskResource::make($task->load(['project', 'assignee', 'creator'])),
        ]);
    }

    /**
     * Show the form for editing a task.
     */
    #[Authorize('update', 'task')]
    public function edit(Request $request, Task $task): Response
    {
        return Inertia::render('tasks/edit', [
            'task' => TaskResource::make($task->load(['project', 'assignee'])),
            ...$this->formOptions($request),
        ]);
    }

    /**
     * Update a task.
     */
    #[Authorize('update', 'task')]
    public function update(TaskRequest $request, Task $task): RedirectResponse
    {
        $task->fill($request->safe()->except(['image', 'remove_image', 'assigned_user_id']));

        if ($request->canAssign() && $request->has('assigned_user_id')) {
            $task->assigned_user_id = $request->validated('assigned_user_id');
        }

        $task->syncImage($request->file('image'), $request->boolean('remove_image'));
        $task->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Task updated.')]);

        return to_route('tasks.show', $task);
    }

    /**
     * Delete a task.
     */
    #[Authorize('delete', 'task')]
    public function destroy(Task $task): RedirectResponse
    {
        $task->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Task deleted.')]);

        return to_route('projects.show', $task->project_id);
    }

    /**
     * Get the options shared by the create and edit forms.
     *
     * The user list is only sent to users who may assign tasks.
     *
     * @return array<string, mixed>
     */
    private function formOptions(Request $request): array
    {
        $canAssign = $request->user()->can('assign', Task::class);

        return [
            'statuses' => Status::options(),
            'projects' => $this->projectOptions(),
            'users' => $canAssign ? $this->userOptions() : [],
            'can' => [
                'assign' => $canAssign,
            ],
        ];
    }

    /**
     * Get all projects as select options.
     */
    private function projectOptions(): AnonymousResourceCollection
    {
        return ProjectSummaryResource::collection(Project::query()->orderBy('name')->get(['id', 'name']));
    }

    /**
     * Get all users as select options.
     */
    private function userOptions(): AnonymousResourceCollection
    {
        return UserSummaryResource::collection(User::query()->orderBy('name')->get(['id', 'name']));
    }
}
