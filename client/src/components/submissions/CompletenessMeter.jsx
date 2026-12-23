import { CheckCircle2, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CompletenessMeter({ checklist, className = '' }) {
  const percent = checklist?.percent ?? 0;
  const checks = checklist?.checks || [];
  const missing = checks.filter((item) => !item.complete && !item.optional);

  return (
    <div className={cn('space-y-3 rounded-xl border border-border bg-card p-4', className)}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-foreground">Submission readiness</span>
        <span className="font-semibold text-primary tabular-nums">{percent}%</span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Submission completeness"
        className="h-2 w-full overflow-hidden rounded-full bg-secondary"
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-200 ease-out',
            percent === 100 ? 'bg-emerald-500' : 'bg-primary'
          )}
          style={{ width: `${percent}%` }}
        />
      </div>

      {checks.length > 0 && (
        <ul className="space-y-1.5 text-xs">
          {checks.map((item) => (
            <li
              key={item.key}
              className="flex items-center gap-2 text-muted-foreground"
            >
              {item.complete ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
              ) : (
                <Circle className="h-3.5 w-3.5 shrink-0 text-muted-foreground/40" />
              )}
              <span className={cn(item.complete && 'text-foreground')}>{item.label}</span>
            </li>
          ))}
        </ul>
      )}

      {missing.length > 0 && (
        <p className="text-[11px] leading-snug text-muted-foreground">
          {missing.length} required item{missing.length === 1 ? '' : 's'} left before final submit.
        </p>
      )}
    </div>
  );
}
