import { cn } from '@/lib/utils';

export function GridBackdrop({ direction = 'down', className }) {
  const mask =
    direction === 'up'
      ? 'radial-gradient(ellipse 85% 90% at 50% 100%, #000 30%, transparent 100%)'
      : 'radial-gradient(ellipse 80% 65% at 50% 0%, #000 35%, transparent 100%)';

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <div
        className="h-full w-full opacity-[0.045] dark:opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      />
    </div>
  );
}
