<?php

namespace App\Http\Controllers;

use App\Enums\Status;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Show the task overview and the active tasks assigned to the current user.
     */
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        $activeTasks = Task::query()
            ->whereBelongsTo($user, 'assignee')
            ->whereNot('status', Status::Completed)
            ->with('project')
            ->orderByRaw('due_date is null')
            ->orderBy('due_date')
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('dashboard', [
            'stats' => $this->statusStats($user),
            'tasks' => TaskResource::collection($activeTasks),
        ]);
    }

    /**
     * Count the tasks in each status, overall and assigned to the given user.
     *
     * @return list<array{status: string, label: string, mine: int, total: int}>
     */
    private function statusStats(User $user): array
    {
        $counts = Task::query()
            ->toBase()
            ->select('status')
            ->selectRaw('count(*) as total')
            ->selectRaw('sum(case when assigned_user_id = ? then 1 else 0 end) as mine', [$user->id])
            ->groupBy('status')
            ->get()
            ->keyBy('status');

        return array_map(fn (Status $status): array => [
            'status' => $status->value,
            'label' => $status->label(),
            'mine' => (int) ($counts[$status->value]->mine ?? 0),
            'total' => (int) ($counts[$status->value]->total ?? 0),
        ], Status::cases());
    }
}
