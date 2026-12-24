import { Command as CommandPrimitive } from 'cmdk';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Command({ className, ...props }) {
  return (
    <CommandPrimitive
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-[20px] bg-transparent text-popover-foreground',
        className
      )}
      {...props}
    />
  );
}

export function CommandDialog({ open, onOpenChange, title = 'Command palette', children }) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="animate-modal-backdrop fixed inset-0 z-[70] bg-black/65 backdrop-blur-[6px]" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="animate-modal-panel glass-panel fixed top-[14vh] left-1/2 z-[70] w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 overflow-hidden p-0 shadow-[var(--elev-lg)] outline-none"
        >
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          <Command className="[&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.1em] [&_[cmdk-group-heading]]:text-muted-foreground">
            {children}
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export function CommandInput({ className, ...props }) {
  return (
    <div className="flex items-center gap-3 border-b border-hairline px-4" cmdk-input-wrapper="">
      <Search className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
      <CommandPrimitive.Input
        className={cn(
          'flex h-13 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        {...props}
      />
      <kbd className="hidden rounded border border-hairline bg-surface-inset px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-block">
        ESC
      </kbd>
    </div>
  );
}

export function CommandList({ className, ...props }) {
  return (
    <CommandPrimitive.List
      className={cn('max-h-[min(60vh,380px)] overflow-y-auto overflow-x-hidden p-2', className)}
      {...props}
    />
  );
}

export function CommandEmpty({ className, ...props }) {
  return (
    <CommandPrimitive.Empty
      className={cn('px-4 py-10 text-center text-sm text-muted-foreground', className)}
      {...props}
    />
  );
}

export function CommandGroup({ className, ...props }) {
  return (
    <CommandPrimitive.Group
      className={cn(
        'overflow-hidden py-1 text-foreground [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:font-medium',
        className
      )}
      {...props}
    />
  );
}

export function CommandItem({ className, ...props }) {
  return (
    <CommandPrimitive.Item
      className={cn(
        'relative flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm text-foreground-secondary outline-none select-none transition-colors',
        'data-[selected=true]:bg-secondary data-[selected=true]:text-foreground',
        'data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50',
        '[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground data-[selected=true]:[&_svg]:text-primary',
        className
      )}
      {...props}
    />
  );
}

export function CommandSeparator({ className, ...props }) {
  return (
    <CommandPrimitive.Separator
      className={cn('-mx-2 my-1.5 h-px bg-hairline', className)}
      {...props}
    />
  );
}

export function CommandShortcut({ className, ...props }) {
  return (
    <span
      className={cn(
        'ml-auto font-mono text-[11px] tracking-wider text-muted-foreground',
        className
      )}
      {...props}
    />
  );
}
