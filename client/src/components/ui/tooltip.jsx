import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { cn } from '@/lib/utils';

export function TooltipProvider({ delayDuration = 220, ...props }) {
  return <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />;
}

export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

export function TooltipContent({ className, sideOffset = 6, ...props }) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          'z-[65] max-w-[240px] rounded-lg border border-border-strong bg-popover px-2.5 py-1.5 text-xs font-medium text-popover-foreground shadow-[var(--elev-md)]',
          className
        )}
        {...props}
      />
    </TooltipPrimitive.Portal>
  );
}
