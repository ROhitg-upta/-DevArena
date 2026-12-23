import { cn } from '@/lib/utils';
import { optimizeCloudinaryUrl } from '@/lib/cloudinaryUrl';

export function Avatar({ src, alt, fallback, className }) {
  const optimizedSrc = optimizeCloudinaryUrl(src, { width: 160 });

  return (
    <div
      className={cn(
        'relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-primary/10 text-xs font-semibold text-primary select-none',
        className
      )}
    >
      {optimizedSrc ? (
        <img
          src={optimizedSrc}
          alt={alt || 'User avatar'}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{fallback}</span>
      )}
    </div>
  );
}
