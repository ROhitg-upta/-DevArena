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

export function CountdownTimer({ deadline, className = '' }) {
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
      <div className={cn('flex items-center gap-1.5 text-xs font-medium text-destructive', className)}>
        <Clock className="h-3.5 w-3.5 shrink-0" />
        <span>Registration closed</span>
      </div>
    );
  }

  const pad = (n) => String(n).padStart(2, '0');
  const label =
    remaining.days > 0
      ? `${remaining.days}d ${pad(remaining.hours)}h ${pad(remaining.minutes)}m left`
      : `${pad(remaining.hours)}h ${pad(remaining.minutes)}m ${pad(remaining.seconds)}s left`;

  return (
    <div
      className={cn(
        'flex items-center gap-1.5 text-xs font-medium text-muted-foreground tabular-nums',
        remaining.days === 0 && 'text-amber-600 dark:text-amber-400',
        className
      )}
    >
      <Clock className="h-3.5 w-3.5 shrink-0" />
      <span>{label}</span>
    </div>
  );
}
