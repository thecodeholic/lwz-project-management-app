<?php

namespace App\Concerns;

use App\Enums\Status;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;

/**
 * Validation rules for the fields projects and tasks have in common.
 */
trait WorkItemValidationRules
{
    /**
     * Get the validation rules for the shared project and task fields.
     *
     * @return array<string, array<int, Enum|ValidationRule|string>>
     */
    protected function workItemRules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'due_date' => ['nullable', 'date'],
            'status' => ['required', Rule::enum(Status::class)],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_image' => ['sometimes', 'boolean'],
        ];
    }
}
