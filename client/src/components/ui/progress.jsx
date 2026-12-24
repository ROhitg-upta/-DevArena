import * as ProgressPrimitive from '@radix-ui/react-progress';
import { cn } from '@/lib/utils';

const INDICATOR_TONES = {
  primary: 'bg-primary',
  success: 'bg-success-solid',
  warning: 'bg-warning-solid',
  danger: 'bg-destructive-solid',
  info: 'bg-info-solid',
};

export function Progress({ value = 0, tone = 'primary', className, ...props }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <ProgressPrimitive.Root
      value={clamped}
      className={cn(
        'relative h-1.5 w-full overflow-hidden rounded-full bg-surface-inset',
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          'h-full w-full flex-1 rounded-full transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
          INDICATOR_TONES[tone] || INDICATOR_TONES.primary
        )}
        style={{ transform: `translateX(-${100 - clamped}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}
