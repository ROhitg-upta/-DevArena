import { cn } from '@/lib/utils';

const STATUS_META = {
  live: {
    label: 'Live',
    pill: 'border-success/30 bg-success-surface text-success',
    dot: 'bg-success-solid',
    pulse: true,
  },
  upcoming: {
    label: 'Upcoming',
    pill: 'border-info/30 bg-info-surface text-info',
    dot: 'bg-info-solid',
    pulse: false,
  },
  judging: {
    label: 'Judging',
    pill: 'border-ember-500/30 bg-accent text-accent-foreground',
    dot: 'bg-ember-500',
    pulse: false,
  },
  completed: {
    label: 'Completed',
    pill: 'border-border-strong bg-secondary text-secondary-foreground',
    dot: 'bg-muted-foreground',
    pulse: false,
  },
  draft: {
    label: 'Draft',
    pill: 'border-warning/30 bg-warning-surface text-warning',
    dot: 'bg-warning-solid',
    pulse: false,
  },
};

export function StatusPill({ status = 'draft', label, size = 'md', className }) {
  const key = String(status).toLowerCase();
  const meta = STATUS_META[key] || STATUS_META.draft;
  const text = label || meta.label;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap leading-none',
        size === 'sm' ? 'h-5 px-2 text-[11px]' : 'h-6 px-2.5 text-xs',
        meta.pill,
        className
      )}
    >
      <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
        {meta.pulse && (
          <span
            className={cn(
              'absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 motion-reduce:hidden',
              meta.dot
            )}
          />
        )}
        <span className={cn('relative inline-flex h-1.5 w-1.5 rounded-full', meta.dot)} />
      </span>
      <span>{text}</span>
    </span>
  );
}
