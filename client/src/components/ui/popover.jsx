import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cn } from '@/lib/utils';

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;

export function PopoverContent({
  className,
  align = 'center',
  sideOffset = 8,
  glass = false,
  ...props
}) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align={align}
        sideOffset={sideOffset}
        className={cn(
          'z-50 w-72 rounded-xl border border-border-strong bg-popover p-4 text-popover-foreground shadow-[var(--elev-lg)] outline-none',
          glass && 'glass-panel rounded-xl',
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}
