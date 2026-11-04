<?php

namespace Database\Factories;

use App\Enums\Status;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => Str::title(rtrim(fake()->unique()->sentence(3, false), '.')),
            'description' => fake()->paragraph(),
            'image_path' => null,
            'due_date' => fake()->dateTimeBetween('-1 month', '+6 months'),
            'status' => fake()->randomElement(Status::cases()),
            'created_by' => User::factory()->admin(),
        ];
    }

    /**
     * Indicate that the project has the given status.
     */
    public function status(Status $status): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => $status,
        ]);
    }
}
