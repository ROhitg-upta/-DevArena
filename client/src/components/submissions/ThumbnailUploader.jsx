import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Upload } from 'lucide-react';
import { uploadThumbnailApi } from '@/api/submission.api';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/button';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

export function ThumbnailUploader({
  submission,
  onUploaded,
  isReadOnly = false,
  onRequireDraft,
}) {
  const inputRef = useRef(null);
  const toast = useToast();
  const [uploading, setUploading] = useState(false);

  const handleSelect = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      toast.error('Only jpg, jpeg, png, and webp images are allowed.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error('Thumbnail must be 3MB or smaller.');
      return;
    }
    if (!submission?.id) {
      toast.info('Save your draft title first before uploading media.');
      await onRequireDraft?.();
      return;
    }

    setUploading(true);
    try {
      const response = await uploadThumbnailApi(submission.id, file);
      onUploaded?.(response.data.submission);
      toast.success('Project thumbnail updated.');
    } catch (err) {
      toast.error(err.message || 'Thumbnail upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const url = submission?.thumbnail?.url || '';

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Project Thumbnail</h3>
          <p className="text-xs text-muted-foreground">
            16:9 recommended · JPG, JPEG, PNG, or WebP · Max 3MB
          </p>
        </div>

        {!isReadOnly && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading || !submission?.id}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            {url ? 'Replace' : 'Upload'}
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-dashed border-border bg-muted/30">
        {url ? (
          <div className="aspect-[16/9] w-full bg-muted">
            <img
              src={url}
              alt="Project thumbnail preview"
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <button
            type="button"
            disabled={isReadOnly || uploading || !submission?.id}
            onClick={() => inputRef.current?.click()}
            className="flex aspect-[16/7] w-full flex-col items-center justify-center gap-2 px-4 text-center text-sm text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            <ImagePlus className="h-7 w-7 text-primary" />
            <span className="font-medium text-foreground">
              {submission?.id
                ? 'Click to upload thumbnail'
                : 'Save your draft first to upload a thumbnail'}
            </span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleSelect}
      />
    </div>
  );
}
