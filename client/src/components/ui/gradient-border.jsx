import { cn } from '@/lib/utils';

export function GradientBorder({ className, innerClassName, children }) {
  return (
    <div
      className={cn(
        'rounded-[21px] bg-gradient-to-b from-ember-500/35 via-hairline to-hairline p-px',
        className
      )}
    >
      <div className={cn('rounded-[20px] bg-card', innerClassName)}>{children}</div>
    </div>
  );
}
