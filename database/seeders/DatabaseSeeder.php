<?php

namespace Database\Seeders;

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     *
     * Every seeded account uses the password "password".
     */
    public function run(): void
    {
        $admin = User::factory()->admin()->create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
        ]);

        $user = User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

        $users = User::factory(6)->create()->push($user);

        Project::factory(6)
            ->recycle($admin)
            ->create(['created_by' => $admin->id])
            ->each(function (Project $project) use ($admin, $users): void {
                Task::factory(fake()->numberBetween(3, 8))
                    ->for($project)
                    ->state(fn (): array => [
                        'created_by' => fake()->boolean(30) ? $admin->id : $users->random()->id,
                        'assigned_user_id' => fake()->boolean(70) ? $users->random()->id : null,
                    ])
                    ->create();
            });
    }
}
