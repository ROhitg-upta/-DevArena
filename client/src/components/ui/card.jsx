import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const cardVariants = cva(
  'relative rounded-xl border text-card-foreground transition-[transform,border-color,background-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
  {
    variants: {
      variant: {
        default:
          'border-hairline bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]',
        interactive:
          'border-hairline bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:-translate-y-[2px] hover:border-border-strong hover:bg-surface-elevated',
        elevated:
          'border-border-strong bg-surface-elevated shadow-[inset_0_1px_0_rgba(255,255,255,0.06),var(--elev-md)]',
        inset: 'rounded-lg border-hairline bg-surface-inset',
        featured:
          'border-ember-500/35 bg-card shadow-[inset_0_1px_0_rgba(255,107,61,0.28)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export function Card({ className, variant, ...props }) {
  return <div className={cn(cardVariants({ variant }), className)} {...props} />;
}

export function CardHeader({ className, ...props }) {
  return <div className={cn('flex flex-col gap-1.5 p-5 sm:p-6', className)} {...props} />;
}

export function CardTitle({ className, ...props }) {
  return (
    <h3
      className={cn(
        'font-display text-base font-semibold leading-snug tracking-[-0.015em] text-foreground',
        className
      )}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }) {
  return <p className={cn('text-sm leading-relaxed text-muted-foreground', className)} {...props} />;
}

export function CardContent({ className, ...props }) {
  return <div className={cn('p-5 pt-0 sm:p-6 sm:pt-0', className)} {...props} />;
}

export function CardFooter({ className, ...props }) {
  return (
    <div
      className={cn('flex items-center gap-3 border-t border-hairline px-5 py-3.5 sm:px-6', className)}
      {...props}
    />
  );
}

export { cardVariants };
