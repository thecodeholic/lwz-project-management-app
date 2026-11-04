import { ImagePlus, Trash2, Undo2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

/**
 * An image upload with a preview. When editing, the current image can be
 * removed, which submits "remove_image=1".
 */
export default function ImageInput({
    id,
    currentImageUrl,
    invalid,
}: {
    id: string;
    currentImageUrl?: string | null;
    invalid?: boolean;
}) {
    const fileInput = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [shouldRemove, setShouldRemove] = useState(false);

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const shownImageUrl =
        previewUrl ?? (shouldRemove ? null : (currentImageUrl ?? null));

    const clearSelection = () => {
        setPreviewUrl(null);

        if (fileInput.current) {
            fileInput.current.value = '';
        }
    };

    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg border bg-muted sm:w-56">
                {shownImageUrl ? (
                    <img
                        src={shownImageUrl}
                        alt="Selected image preview"
                        className="size-full object-cover"
                    />
                ) : (
                    <ImagePlus className="size-8 text-muted-foreground" />
                )}
            </div>

            <div className="flex flex-col gap-2">
                <input
                    ref={fileInput}
                    id={id}
                    type="file"
                    name="image"
                    accept="image/jpeg,image/png,image/webp"
                    aria-invalid={invalid || undefined}
                    className="text-sm file:mr-3 file:rounded-md file:border file:border-input file:bg-background file:px-3 file:py-1.5 file:text-sm file:font-medium hover:file:bg-accent"
                    onChange={(event) => {
                        const file = event.target.files?.[0];

                        setPreviewUrl(file ? URL.createObjectURL(file) : null);
                        setShouldRemove(false);
                    }}
                />
                <p className="text-xs text-muted-foreground">
                    JPG, PNG or WebP, up to 2 MB.
                </p>

                {previewUrl && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="self-start"
                        onClick={clearSelection}
                    >
                        <Undo2 />
                        Discard selected image
                    </Button>
                )}

                {currentImageUrl && !previewUrl && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="self-start"
                        onClick={() => setShouldRemove(!shouldRemove)}
                    >
                        {shouldRemove ? <Undo2 /> : <Trash2 />}
                        {shouldRemove ? 'Keep current image' : 'Remove image'}
                    </Button>
                )}

                {shouldRemove && !previewUrl && (
                    <input type="hidden" name="remove_image" value="1" />
                )}
            </div>
        </div>
    );
}
