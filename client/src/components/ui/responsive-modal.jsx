import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ResponsiveModal({
  open,
  onClose,
  title,
  description = '',
  closeDisabled = false,
  className = '',
  children,
}) {
  return (
    <DialogPrimitive.Root
      open={Boolean(open)}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !closeDisabled) {
          onClose?.();
        }
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="animate-modal-backdrop fixed inset-0 z-[60] bg-black/60 backdrop-blur-[4px]" />
        <DialogPrimitive.Content
          onEscapeKeyDown={(event) => {
            if (closeDisabled) event.preventDefault();
          }}
          onPointerDownOutside={(event) => {
            if (closeDisabled) event.preventDefault();
          }}
          className={cn(
            'animate-modal-panel fixed right-0 bottom-0 left-0 z-[60] flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-[20px] border border-border-strong bg-card text-card-foreground shadow-[var(--elev-lg)] outline-none pb-[env(safe-area-inset-bottom)]',
            'sm:top-1/2 sm:right-auto sm:bottom-auto sm:left-1/2 sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[20px] sm:pb-0',
            className
          )}
        >
          <div className="glass-nav shrink-0 border-b border-hairline px-5 pt-3 pb-4 sm:px-6 sm:pt-5">
            <div
              className="mx-auto mb-3 h-1 w-10 rounded-full bg-border-strong sm:hidden"
              aria-hidden="true"
            />
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <DialogPrimitive.Title className="font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-foreground">
                  {title}
                </DialogPrimitive.Title>
                {description && (
                  <DialogPrimitive.Description className="text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </DialogPrimitive.Description>
                )}
              </div>
              <DialogPrimitive.Close
                disabled={closeDisabled}
                aria-label="Close dialog"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </DialogPrimitive.Close>
            </div>
          </div>

          <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
