import { forwardRef } from 'react';
import { cva } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const iconButtonVariants = cva(
  'inline-flex shrink-0 items-center justify-center rounded-lg transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer select-none active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        ghost: 'text-muted-foreground hover:bg-secondary hover:text-foreground',
        secondary:
          'border border-hairline bg-[var(--glass-chip-bg)] text-foreground backdrop-blur-md hover:border-border-strong hover:bg-surface-elevated',
        outline:
          'border border-border-strong bg-transparent text-foreground hover:bg-secondary',
        danger:
          'text-destructive hover:bg-destructive-surface hover:text-destructive',
      },
      size: {
        sm: 'h-8 w-8 [&_svg]:size-3.5',
        md: 'h-10 w-10 [&_svg]:size-4',
        lg: 'h-11 w-11 [&_svg]:size-5',
      },
    },
    defaultVariants: {
      variant: 'ghost',
      size: 'md',
    },
  }
);

export const IconButton = forwardRef(function IconButton(
  { className, variant, size, loading = false, disabled = false, children, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={props.type ?? 'button'}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(iconButtonVariants({ variant, size, className }))}
      {...props}
    >
      {loading ? <Loader2 className="animate-spin" strokeWidth={1.75} /> : children}
    </button>
  );
});

export { iconButtonVariants };
