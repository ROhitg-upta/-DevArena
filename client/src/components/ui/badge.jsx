import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-none whitespace-nowrap transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground',
        ember: 'border-ember-500/25 bg-accent text-accent-foreground',
        secondary: 'border-hairline bg-secondary text-secondary-foreground',
        outline: 'border-border-strong bg-transparent text-foreground',
        success: 'border-success/25 bg-success-surface text-success',
        warning: 'border-warning/25 bg-warning-surface text-warning',
        destructive: 'border-destructive/25 bg-destructive-surface text-destructive',
        info: 'border-info/25 bg-info-surface text-info',
        mono: 'border-hairline bg-surface-inset font-mono text-[11px] uppercase tracking-wider text-muted-foreground',
      },
      size: {
        sm: 'h-5 px-2 text-[11px]',
        md: 'h-6 px-2.5 text-xs',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

export function Badge({ className, variant, size, ...props }) {
  return <span className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}

export { badgeVariants };
