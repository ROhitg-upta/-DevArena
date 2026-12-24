import { Badge } from '@/components/ui/badge';

const STATUS_CONFIG = {
  draft: { label: 'Draft', variant: 'warning', dot: 'bg-warning-solid' },
  published: { label: 'Open', variant: 'success', dot: 'bg-success-solid' },
  cancelled: { label: 'Cancelled', variant: 'destructive', dot: 'bg-destructive-solid' },
  completed: { label: 'Completed', variant: 'secondary', dot: 'bg-muted-foreground' },
  upcoming: { label: 'Upcoming', variant: 'info', dot: 'bg-info-solid' },
  live: { label: 'Live Now', variant: 'success', dot: 'bg-success-solid', pulse: true },
  past: { label: 'Past', variant: 'secondary', dot: 'bg-muted-foreground' },
};

export function StatusBadge({ status, className }) {
  const key = String(status || '').toLowerCase();
  const config = STATUS_CONFIG[key] || {
    label: status || 'Status',
    variant: 'secondary',
    dot: 'bg-muted-foreground',
  };

  return (
    <Badge variant={config.variant} className={className}>
      <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
        {config.pulse && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 motion-reduce:hidden ${config.dot}`}
          />
        )}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${config.dot}`} />
      </span>
      <span>{config.label}</span>
    </Badge>
  );
}
