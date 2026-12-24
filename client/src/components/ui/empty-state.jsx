import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  action,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-surface-inset/50 px-6 py-12 text-center',
        className
      )}
    >
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-hairline bg-card text-muted-foreground shadow-[var(--elev-xs)]">
          <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
        </div>
      )}
      <h3 className="font-display text-base font-semibold tracking-[-0.015em] text-foreground">
        {title}
      </h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {action ? (
        <div className="mt-5">{action}</div>
      ) : (
        actionLabel &&
        onAction && (
          <Button className="mt-5" onClick={onAction}>
            {actionLabel}
          </Button>
        )
      )}
    </div>
  );
}
