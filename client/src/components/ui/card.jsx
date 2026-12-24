import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const cardVariants = cva(
  'relative rounded-[20px] border text-card-foreground transition-[transform,border-color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
  {
    variants: {
      variant: {
        default: 'border-hairline bg-card shadow-[var(--elev-sm)]',
        interactive:
          'border-hairline bg-card shadow-[var(--elev-sm)] hover:-translate-y-[2px] hover:border-border-strong hover:shadow-[var(--elev-md)]',
        elevated: 'border-hairline bg-card shadow-[var(--elev-md)]',
        hero: 'rounded-[28px] border-hairline bg-card shadow-[var(--elev-md)]',
        inset: 'rounded-[16px] border-hairline bg-surface-inset',
        featured:
          'rounded-[28px] border-ember-500/30 bg-card shadow-[var(--elev-md)]',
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
