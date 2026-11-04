<?php

namespace App\Concerns;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * Stores a single optional image on the public disk for a model.
 *
 * The consuming model must have a nullable "image_path" column.
 */
trait HasImage
{
    /**
     * Delete the stored image file once the model is deleted.
     */
    public static function bootHasImage(): void
    {
        static::deleted(function (self $model): void {
            $model->deleteImageFile();
        });
    }

    /**
     * Get the disk the images are stored on.
     */
    public static function imageDisk(): string
    {
        return 'public';
    }

    /**
     * Replace the image with an uploaded file, or remove it.
     *
     * The model still has to be saved afterwards.
     */
    public function syncImage(?UploadedFile $image, bool $shouldRemove = false): void
    {
        if ($image === null && ! $shouldRemove) {
            return;
        }

        $this->deleteImageFile();

        $this->image_path = $image?->store($this->getTable(), static::imageDisk()) ?: null;
    }

    /**
     * Delete the stored image file, if there is one.
     */
    public function deleteImageFile(): void
    {
        if ($this->image_path !== null) {
            Storage::disk(static::imageDisk())->delete($this->image_path);
        }
    }

    /**
     * Get the public URL of the image.
     *
     * @return Attribute<string|null, never>
     */
    protected function imageUrl(): Attribute
    {
        return Attribute::get(fn (): ?string => $this->image_path === null
            ? null
            : Storage::disk(static::imageDisk())->url($this->image_path));
    }
}
