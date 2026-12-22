import { cn } from '@/lib/utils';

export function TeamCapacityBar({ current, max, min = 1, className = '' }) {
  const safeMax = Math.max(1, Number(max) || 1);
  const safeCurrent = Math.max(0, Math.min(safeMax, Number(current) || 0));
  const percent = Math.round((safeCurrent / safeMax) * 100);
  const meetsMin = safeCurrent >= min;

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-muted-foreground">Team capacity</span>
        <span className="font-semibold text-foreground tabular-nums">
          {safeCurrent} / {safeMax} members
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={safeCurrent}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-label="Team member capacity"
        className="h-2 w-full overflow-hidden rounded-full bg-secondary"
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-200 ease-out',
            meetsMin ? 'bg-primary' : 'bg-amber-500'
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
      {!meetsMin && (
        <p className="text-[11px] text-amber-600 dark:text-amber-400">
          Needs at least {min} member{min === 1 ? '' : 's'} to lock
        </p>
      )}
    </div>
  );
}
