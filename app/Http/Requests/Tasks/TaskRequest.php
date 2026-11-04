<?php

namespace App\Http\Requests\Tasks;

use App\Concerns\WorkItemValidationRules;
use App\Models\Project;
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
     * Anyone who may create or update the task may also set its assignee.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            ...$this->workItemRules(),
            'project_id' => ['required', 'integer', Rule::exists(Project::class, 'id')],
            'assigned_user_id' => ['nullable', 'integer', Rule::exists(User::class, 'id')],
        ];
    }
}
