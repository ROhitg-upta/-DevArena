import { Badge } from '@/components/ui/badge';

const STATUS_CONFIG = {
  draft: { label: 'Draft', variant: 'secondary' },
  published: { label: 'Published', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'destructive' },
  completed: { label: 'Completed', variant: 'outline' },
  upcoming: { label: 'Upcoming', variant: 'outline' },
  live: { label: 'Live Now', variant: 'success' },
  past: { label: 'Past', variant: 'secondary' },
};

export function StatusBadge({ status, className }) {
  const config = STATUS_CONFIG[status] || { label: status, variant: 'secondary' };
  return (
    <Badge variant={config.variant} className={className}>
      {status === 'live' && (
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
      )}
      {config.label}
    </Badge>
  );
}
