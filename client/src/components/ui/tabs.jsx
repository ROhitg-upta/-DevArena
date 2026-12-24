import { createContext, useContext, useId } from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { MOTION_SPRING } from '@/lib/motion';

const TabsVariantContext = createContext({ variant: 'underline', layoutGroupId: 'tabs' });

export function Tabs({ variant = 'underline', className, ...props }) {
  const layoutGroupId = useId();
  return (
    <TabsVariantContext.Provider value={{ variant, layoutGroupId }}>
      <TabsPrimitive.Root className={cn('flex flex-col gap-4', className)} {...props} />
    </TabsVariantContext.Provider>
  );
}

export function TabsList({ className, ...props }) {
  const { variant } = useContext(TabsVariantContext);
  return (
    <TabsPrimitive.List
      className={cn(
        variant === 'segmented'
          ? 'inline-flex w-fit items-center gap-1 rounded-xl border border-hairline bg-surface-inset p-1'
          : 'flex items-center gap-1 overflow-x-auto border-b border-hairline',
        className
      )}
      {...props}
    />
  );
}

export function TabsTrigger({ className, active = false, children, ...props }) {
  const { variant, layoutGroupId } = useContext(TabsVariantContext);

  return (
    <TabsPrimitive.Trigger
      className={cn(
        'group relative inline-flex shrink-0 items-center justify-center gap-2 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'disabled:pointer-events-none disabled:opacity-50',
        variant === 'segmented'
          ? 'rounded-lg px-3 py-1.5 text-muted-foreground hover:text-foreground data-[state=active]:text-foreground'
          : 'px-3 py-2.5 text-muted-foreground hover:text-foreground data-[state=active]:text-foreground',
        className
      )}
      {...props}
    >
      {variant === 'segmented' && active && (
        <motion.span
          layoutId={`${layoutGroupId}-seg`}
          transition={MOTION_SPRING.snappy}
          className="absolute inset-0 -z-0 rounded-lg border border-hairline bg-card shadow-[var(--elev-xs)]"
          aria-hidden="true"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      {variant === 'underline' && active && (
        <motion.span
          layoutId={`${layoutGroupId}-underline`}
          transition={MOTION_SPRING.snappy}
          className="absolute right-0 -bottom-px left-0 h-[2px] rounded-full bg-primary"
          aria-hidden="true"
        />
      )}
      {variant === 'underline' && !active && (
        <span
          className="absolute right-0 -bottom-px left-0 hidden h-[2px] rounded-full bg-primary group-data-[state=active]:block"
          aria-hidden="true"
        />
      )}
      {variant === 'segmented' && !active && (
        <span
          className="pointer-events-none absolute inset-0 hidden rounded-lg border border-hairline bg-card shadow-[var(--elev-xs)] group-data-[state=active]:block"
          style={{ zIndex: 0 }}
          aria-hidden="true"
        />
      )}
    </TabsPrimitive.Trigger>
  );
}

export function TabsContent({ className, ...props }) {
  return (
    <TabsPrimitive.Content
      className={cn(
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-lg',
        className
      )}
      {...props}
    />
  );
}
