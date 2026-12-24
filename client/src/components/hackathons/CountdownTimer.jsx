import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

const getRemaining = (deadline) => {
  const diff = new Date(deadline).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { expired: false, days, hours, minutes, seconds };
};

export function CountdownTimer({ deadline, className = '', prominent = false }) {
  const [remaining, setRemaining] = useState(() => getRemaining(deadline));

  useEffect(() => {
    setRemaining(getRemaining(deadline));
    const interval = setInterval(() => {
      setRemaining(getRemaining(deadline));
    }, 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  if (remaining.expired) {
    return (
      <div
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full bg-destructive-surface px-3 py-1 font-mono text-xs font-medium text-destructive',
          className
        )}
      >
        <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
        <span>Registration closed</span>
      </div>
    );
  }

  const pad = (n) => String(n).padStart(2, '0');

  if (prominent) {
    const units = [
      { label: 'D', value: pad(remaining.days) },
      { label: 'H', value: pad(remaining.hours) },
      { label: 'M', value: pad(remaining.minutes) },
      { label: 'S', value: pad(remaining.seconds) },
    ];
    return (
      <div
        className={cn('grid grid-cols-4 gap-2', className)}
        aria-label={`Registration closes in ${remaining.days} days, ${remaining.hours} hours, ${remaining.minutes} minutes`}
      >
        {units.map((unit) => (
          <div
            key={unit.label}
            className="flex flex-col items-center rounded-[14px] border border-hairline bg-surface-inset py-2.5"
          >
            <span className="font-mono text-lg font-semibold leading-none text-foreground tabular-nums">
              {unit.value}
            </span>
            <span className="mt-1 font-mono text-[10px] tracking-[0.1em] text-muted-foreground">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  const label =
    remaining.days > 0
      ? `${remaining.days}d ${pad(remaining.hours)}h ${pad(remaining.minutes)}m left`
      : `${pad(remaining.hours)}h ${pad(remaining.minutes)}m ${pad(remaining.seconds)}s left`;

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 font-mono text-xs font-medium text-muted-foreground tabular-nums',
        remaining.days === 0 && 'text-warning',
        className
      )}
    >
      <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
      <span>{label}</span>
    </div>
  );
}
