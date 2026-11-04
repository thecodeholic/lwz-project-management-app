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
     * Show all tasks on a board with one column per status.
     */
    public function board(Request $request): Response
    {
        $filters = $request->only(['search', 'project_id', 'assigned_user_id']);

        $tasks = Task::query()
            ->filter($filters)
            ->with(['project', 'assignee', 'creator'])
            ->latest()
            ->get();

        return Inertia::render('tasks/board', [
            'tasks' => TaskResource::collection($tasks),
            'filters' => $filters,
            ...$this->formOptions(),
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
            ...$this->formOptions(),
        ]);
    }

    /**
     * Store a newly created task.
     */
    #[Authorize('create', Task::class)]
    public function store(TaskRequest $request): RedirectResponse
    {
        $task = new Task($request->safe()->except(['image', 'remove_image']));
        $task->created_by = $request->user()->id;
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
    public function edit(Task $task): Response
    {
        return Inertia::render('tasks/edit', [
            'task' => TaskResource::make($task->load(['project', 'assignee'])),
            ...$this->formOptions(),
        ]);
    }

    /**
     * Update a task.
     *
     * The assignee is only changed when the request sends the field. Edits
     * made from the board return to the board with its filters intact.
     */
    #[Authorize('update', 'task')]
    public function update(TaskRequest $request, Task $task): RedirectResponse
    {
        $task->fill($request->safe()->except(['image', 'remove_image']));
        $task->syncImage($request->file('image'), $request->boolean('remove_image'));
        $task->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Task updated.')]);

        if ($request->query('from') === 'board') {
            return redirect()->back(fallback: route('tasks.board'));
        }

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
     * @return array<string, mixed>
     */
    private function formOptions(): array
    {
        return [
            'statuses' => Status::options(),
            'projects' => $this->projectOptions(),
            'users' => $this->userOptions(),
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
