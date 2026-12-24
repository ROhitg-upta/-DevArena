import { FolderOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

export function EmptyState({
  icon: Icon = FolderOpen,
  title = 'No results found',
  description = 'Try adjusting your filters or check back later.',
  action = null,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-[24px] border border-dashed border-border-strong bg-card/80 px-6 py-16 text-center',
        className
      )}
    >
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-[20px] bg-accent text-primary shadow-[var(--elev-xs)]">
        <Icon className="h-7 w-7" strokeWidth={1.6} aria-hidden="true" />
      </div>
      <h3 className="font-display text-xl font-semibold tracking-[-0.025em] text-foreground">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
        {description}
      </p>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
