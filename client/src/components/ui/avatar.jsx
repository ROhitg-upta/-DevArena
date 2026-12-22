import { cn } from '@/lib/utils';

export function Avatar({ src, alt, fallback, className }) {
  return (
    <div
      className={cn(
        'relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-primary/10 text-xs font-semibold text-primary select-none',
        className
      )}
    >
      {src ? (
        <img src={src} alt={alt || 'User avatar'} className="h-full w-full object-cover" />
      ) : (
        <span>{fallback}</span>
      )}
    </div>
  );
}
