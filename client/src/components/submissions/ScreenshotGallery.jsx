import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  ImagePlus,
  Loader2,
  Trash2,
} from 'lucide-react';
import {
  removeScreenshotApi,
  updateSubmissionApi,
  uploadScreenshotsApi,
} from '@/api/submission.api';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_SCREENSHOTS = 5;

export function ScreenshotGallery({
  submission,
  onUpdated,
  isReadOnly = false,
}) {
  const inputRef = useRef(null);
  const toast = useToast();
  const [uploading, setUploading] = useState(false);
  const [dragIndex, setDragIndex] = useState(null);
  const [reordering, setReordering] = useState(false);

  const screenshots = Array.isArray(submission?.screenshots) ? submission.screenshots : [];
  const remaining = Math.max(0, MAX_SCREENSHOTS - screenshots.length);

  const handleFilesSelected = async (event) => {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    if (selected.length === 0 || !submission?.id) return;

    if (selected.length > remaining) {
      toast.error(`You can only add ${remaining} more screenshot(s) (max 5).`);
      return;
    }

    for (const file of selected) {
      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        toast.error(`"${file.name}" must be jpg, jpeg, png, or webp.`);
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        toast.error(`"${file.name}" exceeds the 3MB limit.`);
        return;
      }
    }

    setUploading(true);
    try {
      const response = await uploadScreenshotsApi(submission.id, selected);
      onUpdated?.(response.data.submission);
      toast.success(`Uploaded ${selected.length} screenshot${selected.length === 1 ? '' : 's'}.`);
    } catch (err) {
      toast.error(err.message || 'Screenshot upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const persistOrder = async (nextShots, previousShots) => {
    if (!submission?.id) return;
    setReordering(true);
    onUpdated?.({ ...submission, screenshots: nextShots });
    try {
      const response = await updateSubmissionApi(submission.id, {
        screenshotOrder: nextShots.map((item) => item.publicId),
      });
      onUpdated?.(response.data.submission);
      toast.success('Screenshot order updated.');
    } catch (err) {
      onUpdated?.({ ...submission, screenshots: previousShots });
      toast.error(err.message || 'Could not reorder screenshots.');
    } finally {
      setReordering(false);
    }
  };

  const moveShot = (fromIdx, toIdx) => {
    if (
      isReadOnly ||
      reordering ||
      fromIdx === toIdx ||
      toIdx < 0 ||
      toIdx >= screenshots.length
    ) {
      return;
    }
    const previous = screenshots;
    const next = [...screenshots];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    persistOrder(next, previous);
  };

  const handleRemoveOptimistic = async (targetPublicId) => {
    if (!submission?.id || isReadOnly) return;
    const previous = submission;
    const nextShots = screenshots.filter((item) => item.publicId !== targetPublicId);

    // Optimistically remove immediately, rolling back cleanly if request fails
    onUpdated?.({ ...submission, screenshots: nextShots });
    try {
      const response = await removeScreenshotApi(submission.id, targetPublicId);
      onUpdated?.(response.data.submission);
      toast.success('Screenshot removed.');
    } catch (err) {
      onUpdated?.(previous);
      toast.error(err.message || 'Failed to remove screenshot.');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Screenshots ({screenshots.length}/{MAX_SCREENSHOTS})
          </h3>
          <p className="text-xs text-muted-foreground">
            Drag or use arrow controls to reorder. Max 3MB each.
          </p>
        </div>

        {!isReadOnly && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading || remaining === 0 || !submission?.id}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5" />
            )}
            Add screenshots
          </Button>
        )}
      </div>

      {screenshots.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-xs text-muted-foreground">
          {submission?.id
            ? 'No screenshots uploaded yet. Showcase your product flow and key screens.'
            : 'Save your draft first to upload screenshots.'}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {screenshots.map((shot, index) => (
            <li
              key={shot.publicId}
              draggable={!isReadOnly && !reordering}
              onDragStart={() => setDragIndex(index)}
              onDragOver={(e) => {
                if (!isReadOnly) e.preventDefault();
              }}
              onDrop={() => {
                if (dragIndex !== null && dragIndex !== index) {
                  moveShot(dragIndex, index);
                }
                setDragIndex(null);
              }}
              onDragEnd={() => setDragIndex(null)}
              className={cn(
                'overflow-hidden rounded-xl border border-border bg-card transition-opacity',
                dragIndex === index && 'opacity-50'
              )}
            >
              <div className="aspect-[16/10] w-full bg-muted">
                <img
                  src={shot.url}
                  alt={`Screenshot ${index + 1}`}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex items-center justify-between gap-1 border-t border-border px-2.5 py-1.5">
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
                  {!isReadOnly && <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />}
                  #{index + 1}
                </span>

                {!isReadOnly && (
                  <div className="flex items-center gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      disabled={index === 0 || reordering}
                      onClick={() => moveShot(index, index - 1)}
                      aria-label={`Move screenshot ${index + 1} left`}
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      disabled={index === screenshots.length - 1 || reordering}
                      onClick={() => moveShot(index, index + 1)}
                      aria-label={`Move screenshot ${index + 1} right`}
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => handleRemoveOptimistic(shot.publicId)}
                      aria-label={`Remove screenshot ${index + 1}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFilesSelected}
      />
    </div>
  );
}
