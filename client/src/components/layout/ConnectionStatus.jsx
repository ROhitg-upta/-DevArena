import { useSocket } from '@/context/SocketContext';
import { cn } from '@/lib/utils';

const STATUS_CONFIG = {
  online: {
    label: 'Online',
    srLabel: 'Real-time connection online',
    dotClass: 'bg-emerald-500',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    borderClass: 'border-emerald-500/25 bg-emerald-500/10',
    pulse: false,
  },
  connecting: {
    label: 'Connecting',
    srLabel: 'Connecting to real-time updates',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-700 dark:text-amber-400',
    borderClass: 'border-amber-500/25 bg-amber-500/10',
    pulse: true,
  },
  reconnecting: {
    label: 'Reconnecting',
    srLabel: 'Reconnecting to real-time updates',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-700 dark:text-amber-400',
    borderClass: 'border-amber-500/25 bg-amber-500/10',
    pulse: true,
  },
  disconnected: {
    label: 'Offline',
    srLabel: 'Real-time connection offline',
    dotClass: 'bg-muted-foreground/60',
    textClass: 'text-muted-foreground',
    borderClass: 'border-border bg-muted/50',
    pulse: false,
  },
};

export function ConnectionStatus({ compact = false, className }) {
  const { connectionState } = useSocket();
  const config = STATUS_CONFIG[connectionState] || STATUS_CONFIG.disconnected;

  return (
    <span
      role="status"
      aria-live="polite"
      aria-label={config.srLabel}
      title={config.srLabel}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors duration-150',
        compact && 'h-6 px-1.5 sm:px-2',
        config.borderClass,
        config.textClass,
        className
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          config.dotClass,
          config.pulse && 'animate-pulse'
        )}
        aria-hidden="true"
      />
      <span className={cn(compact && 'hidden sm:inline')}>{config.label}</span>
    </span>
  );
}
