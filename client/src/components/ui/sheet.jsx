import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cva } from 'class-variance-authority';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;
export const SheetPortal = DialogPrimitive.Portal;

export function SheetOverlay({ className, ...props }) {
  return (
    <DialogPrimitive.Overlay
      className={cn(
        'fixed inset-0 z-[60] bg-black/60 backdrop-blur-[4px] animate-modal-backdrop',
        className
      )}
      {...props}
    />
  );
}

const sheetVariants = cva(
  'fixed z-[60] flex flex-col bg-card text-card-foreground shadow-[var(--elev-lg)] outline-none border-hairline',
  {
    variants: {
      side: {
        top: 'inset-x-0 top-0 max-h-[90vh] rounded-b-[20px] border-b',
        bottom:
          'inset-x-0 bottom-0 max-h-[90vh] rounded-t-[20px] border-t pb-[env(safe-area-inset-bottom)]',
        left: 'inset-y-0 left-0 h-full w-[min(86vw,300px)] border-r',
        right: 'inset-y-0 right-0 h-full w-[min(92vw,420px)] border-l',
      },
    },
    defaultVariants: {
      side: 'right',
    },
  }
);

export function SheetContent({
  side = 'right',
  glass = false,
  showClose = true,
  className,
  children,
  ...props
}) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <DialogPrimitive.Content
        className={cn(
          sheetVariants({ side }),
          glass && 'glass-panel rounded-none',
          side === 'bottom' && glass && 'rounded-t-[20px]',
          side === 'top' && glass && 'rounded-b-[20px]',
          className
        )}
        {...props}
      >
        {side === 'bottom' && (
          <div className="mx-auto mt-3 mb-1 h-1 w-10 rounded-full bg-border-strong" aria-hidden="true" />
        )}
        {children}
        {showClose && (
          <DialogPrimitive.Close
            aria-label="Close panel"
            className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </SheetPortal>
  );
}

export function SheetHeader({ className, ...props }) {
  return (
    <div
      className={cn('flex flex-col gap-1.5 border-b border-hairline px-5 py-4 pr-12', className)}
      {...props}
    />
  );
}

export function SheetTitle({ className, ...props }) {
  return (
    <DialogPrimitive.Title
      className={cn('font-display text-lg font-semibold leading-snug tracking-[-0.02em]', className)}
      {...props}
    />
  );
}

export function SheetDescription({ className, ...props }) {
  return (
    <DialogPrimitive.Description
      className={cn('text-sm leading-relaxed text-muted-foreground', className)}
      {...props}
    />
  );
}
