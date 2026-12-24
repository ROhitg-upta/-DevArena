import { forwardRef, useId } from 'react';
import { cn } from '@/lib/utils';

export const Textarea = forwardRef(function Textarea(
  { className, containerClassName, label, helperText, error, id, ...props },
  ref
) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const helperId = helperText ? `${fieldId}-helper` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [props['aria-describedby'], errorId, !error ? helperId : undefined]
    .filter(Boolean)
    .join(' ') || undefined;

  const isWrapped = Boolean(label || helperText || error);

  const textareaEl = (
    <textarea
      ref={ref}
      id={isWrapped ? fieldId : id}
      aria-invalid={error ? true : props['aria-invalid']}
      aria-describedby={describedBy}
      className={cn(
        'flex min-h-[104px] w-full rounded-lg border border-input bg-surface-inset px-3.5 py-2.5 text-base text-foreground shadow-[var(--elev-xs)] transition-[border-color,background-color,box-shadow] duration-150 sm:text-sm',
        'placeholder:text-muted-foreground/80',
        'hover:border-border-strong',
        'focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'disabled:cursor-not-allowed disabled:opacity-55',
        'read-only:border-dashed read-only:bg-muted',
        error && 'border-destructive hover:border-destructive focus-visible:border-destructive focus-visible:ring-destructive',
        className
      )}
      {...props}
    />
  );

  if (!isWrapped) {
    return textareaEl;
  }

  return (
    <div className={cn('flex w-full flex-col gap-1.5', containerClassName)}>
      {label && (
        <label
          htmlFor={fieldId}
          className="text-sm font-medium leading-none text-foreground"
        >
          {label}
        </label>
      )}
      {textareaEl}
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : (
        helperText && (
          <p id={helperId} className="text-xs text-muted-foreground">
            {helperText}
          </p>
        )
      )}
    </div>
  );
});
