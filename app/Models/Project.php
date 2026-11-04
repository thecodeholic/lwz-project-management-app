<?php

namespace App\Models;

use App\Concerns\HasImage;
use App\Enums\Status;
use Database\Factories\ProjectFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

/**
 * @property int $id
 * @property string $name
 * @property string|null $description
 * @property string|null $image_path
 * @property-read string|null $image_url
 * @property Carbon|null $due_date
 * @property Status $status
 * @property int|null $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'description', 'due_date', 'status'])]
class Project extends Model
{
    /** @use HasFactory<ProjectFactory> */
    use HasFactory, HasImage;

    /**
     * Remove the images of the project's tasks, which the database deletes by cascade.
     */
    protected static function booted(): void
    {
        static::deleting(function (Project $project): void {
            $taskImagePaths = $project->tasks()->whereNotNull('image_path')->pluck('image_path');

            if ($taskImagePaths->isNotEmpty()) {
                Storage::disk(Task::imageDisk())->delete($taskImagePaths->all());
            }
        });
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'due_date' => 'date',
            'status' => Status::class,
        ];
    }

    /**
     * Get the tasks of the project.
     *
     * @return HasMany<Task, $this>
     */
    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    /**
     * Get the user who created the project.
     *
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Filter projects by a search term and status.
     *
     * @param  Builder<Project>  $query
     * @param  array{search?: string|null, status?: string|null}  $filters
     */
    public function scopeFilter(Builder $query, array $filters): void
    {
        $query
            ->when($filters['search'] ?? null, fn (Builder $query, string $search) => $query->whereLike('name', '%'.$search.'%'))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status));
    }
}
