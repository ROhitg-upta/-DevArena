import { cn } from '@/lib/utils';

export function GlassPanel({ className, as: Comp = 'div', ...props }) {
  return <Comp className={cn('glass-panel', className)} {...props} />;
}
