<?php

namespace App\Http\Requests\Projects;

use App\Concerns\WorkItemValidationRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates creating and updating a project.
 */
class ProjectRequest extends FormRequest
{
    use WorkItemValidationRules;

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return $this->workItemRules();
    }
}
