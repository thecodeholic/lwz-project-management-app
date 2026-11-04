<?php

namespace App\Http\Requests\Tasks;

use App\Concerns\WorkItemValidationRules;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validates creating and updating a task.
 */
class TaskRequest extends FormRequest
{
    use WorkItemValidationRules;

    /**
     * Get the validation rules that apply to the request.
     *
     * Only users who may assign tasks can send an assignee.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            ...$this->workItemRules(),
            'project_id' => ['required', 'integer', Rule::exists(Project::class, 'id')],
            'assigned_user_id' => [
                Rule::prohibitedIf(! $this->canAssign()),
                'nullable',
                'integer',
                Rule::exists(User::class, 'id'),
            ],
        ];
    }

    /**
     * Get the custom validation messages.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'assigned_user_id.prohibited' => __('Only administrators can assign tasks to users.'),
        ];
    }

    /**
     * Determine whether the current user may assign the task to a user.
     */
    public function canAssign(): bool
    {
        return $this->user()?->can('assign', Task::class) ?? false;
    }
}
