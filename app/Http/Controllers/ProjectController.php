<?php

namespace App\Http\Controllers;

use App\Enums\Status;
use App\Http\Requests\Projects\ProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Http\Resources\TaskResource;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Attributes\Controllers\Authorize;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    /**
     * List all projects.
     */
    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'status']);

        $projects = Project::query()
            ->filter($filters)
            ->withCount('tasks')
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('projects/index', [
            'projects' => ProjectResource::collection($projects),
            'filters' => $filters,
            'statuses' => Status::options(),
            'can' => [
                'create' => $request->user()->can('create', Project::class),
            ],
        ]);
    }

    /**
     * Show the form for creating a project.
     */
    #[Authorize('create', Project::class)]
    public function create(): Response
    {
        return Inertia::render('projects/create', [
            'statuses' => Status::options(),
        ]);
    }

    /**
     * Store a newly created project.
     */
    #[Authorize('create', Project::class)]
    public function store(ProjectRequest $request): RedirectResponse
    {
        $project = new Project($request->safe()->except(['image', 'remove_image']));
        $project->created_by = $request->user()->id;
        $project->syncImage($request->file('image'));
        $project->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Project created.')]);

        return to_route('projects.show', $project);
    }

    /**
     * Show a project with its tasks.
     */
    public function show(Request $request, Project $project): Response
    {
        $filters = $request->only(['search', 'status', 'assigned_user_id']);

        $tasks = $project->tasks()
            ->filter($filters)
            ->with(['assignee', 'creator'])
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('projects/show', [
            'project' => ProjectResource::make($project->load('creator')->loadCount('tasks')),
            'tasks' => TaskResource::collection($tasks),
            'filters' => $filters,
            'statuses' => Status::options(),
            'can' => [
                'create_task' => $request->user()->can('create', Task::class),
            ],
        ]);
    }

    /**
     * Show the form for editing a project.
     */
    #[Authorize('update', 'project')]
    public function edit(Project $project): Response
    {
        return Inertia::render('projects/edit', [
            'project' => ProjectResource::make($project),
            'statuses' => Status::options(),
        ]);
    }

    /**
     * Update a project.
     */
    #[Authorize('update', 'project')]
    public function update(ProjectRequest $request, Project $project): RedirectResponse
    {
        $project->fill($request->safe()->except(['image', 'remove_image']));
        $project->syncImage($request->file('image'), $request->boolean('remove_image'));
        $project->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Project updated.')]);

        return to_route('projects.show', $project);
    }

    /**
     * Delete a project together with its tasks.
     */
    #[Authorize('delete', 'project')]
    public function destroy(Project $project): RedirectResponse
    {
        $project->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Project deleted.')]);

        return to_route('projects.index');
    }
}
