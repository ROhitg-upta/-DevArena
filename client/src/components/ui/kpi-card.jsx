import { cn } from '@/lib/utils';

export function KpiCard({
  label,
  value,
  sublabel,
  delta,
  deltaTone = 'success',
  icon: Icon,
  accent = false,
  className,
}) {
  const deltaClass =
    deltaTone === 'danger'
      ? 'text-destructive bg-destructive-surface border-destructive/20'
      : deltaTone === 'warning'
        ? 'text-warning bg-warning-surface border-warning/20'
        : deltaTone === 'neutral'
          ? 'text-muted-foreground bg-secondary border-hairline'
          : 'text-success bg-success-surface border-success/20';

  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-xl border p-5 transition-colors',
        accent
          ? 'border-ember-500/35 bg-card shadow-[inset_0_1px_0_rgba(255,107,61,0.22)]'
          : 'border-hairline bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          {label}
        </span>
        {Icon && (
          <Icon
            className={cn('h-4 w-4 shrink-0', accent ? 'text-primary' : 'text-muted-foreground')}
            strokeWidth={1.75}
            aria-hidden="true"
          />
        )}
      </div>

      <div className="font-display text-3xl font-bold leading-none tracking-[-0.03em] text-foreground tabular-nums">
        {value}
      </div>

      {(delta || sublabel) && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {delta && (
            <span
              className={cn(
                'inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums',
                deltaClass
              )}
            >
              {delta}
            </span>
          )}
          {sublabel && <span>{sublabel}</span>}
        </div>
      )}
    </div>
  );
}
