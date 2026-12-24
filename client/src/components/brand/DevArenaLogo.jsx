import { cn } from '@/lib/utils';

export function DevArenaLogo({
  variant = 'lockup',
  size = 28,
  mono = false,
  className,
}) {
  const sparkFill = mono ? 'currentColor' : 'var(--primary)';

  const mark = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="7.5"
        fill={mono ? 'transparent' : 'currentColor'}
        fillOpacity={mono ? 0 : 0.04}
        stroke="currentColor"
        strokeOpacity={mono ? 0.4 : 0.14}
        strokeWidth="1.25"
      />
      <path
        d="M12.5 9.5L7.5 16L12.5 22.5"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M19.5 9.5L24.5 16L19.5 22.5"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <polygon points="16,11.5 19.25,16 16,20.5 12.75,16" fill={sparkFill} />
    </svg>
  );

  if (variant === 'mark') {
    return (
      <span className={cn('inline-flex items-center text-foreground', className)}>
        {mark}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2.5 text-foreground select-none',
        className
      )}
    >
      {mark}
      <span className="font-display text-[19px] leading-none tracking-[-0.04em]">
        <span className="font-bold text-foreground">Dev</span>
        <span className={cn('font-medium', mono ? 'text-current' : 'text-muted-foreground')}>
          Arena
        </span>
      </span>
    </span>
  );
}
