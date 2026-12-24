import { cn } from '@/lib/utils';
import { optimizeCloudinaryUrl } from '@/lib/cloudinaryUrl';

const AVATAR_TONES = [
  'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-100',
  'bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200',
  'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
  'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200',
  'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
  'bg-fuchsia-100 text-fuchsia-900 dark:bg-fuchsia-950 dark:text-fuchsia-200',
];

const getToneClass = (seed = '') => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
};

export function Avatar({ src, alt, fallback, seed, online = false, className }) {
  const optimizedSrc = optimizeCloudinaryUrl(src, { width: 160 });
  const toneClass = getToneClass(seed || alt || fallback || 'DA');

  return (
    <div className={cn('relative inline-flex h-9 w-9 shrink-0', className)}>
      <div
        className={cn(
          'flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-hairline font-display text-xs font-semibold tracking-tight select-none',
          !optimizedSrc && toneClass
        )}
      >
        {optimizedSrc ? (
          <img
            src={optimizedSrc}
            alt={alt || 'User avatar'}
            width={160}
            height={160}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <span aria-hidden="true">{fallback}</span>
        )}
      </div>
      {online && (
        <span
          className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-success-solid ring-2 ring-card"
          aria-label="Online"
        />
      )}
    </div>
  );
}
