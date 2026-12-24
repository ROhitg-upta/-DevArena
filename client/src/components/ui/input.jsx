import { forwardRef, useId } from 'react';
import { cn } from '@/lib/utils';

export const Input = forwardRef(function Input(
  {
    className,
    containerClassName,
    type = 'text',
    label,
    helperText,
    error,
    leftIcon,
    rightElement,
    id,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const helperId = helperText ? `${inputId}-helper` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [props['aria-describedby'], errorId, !error ? helperId : undefined]
    .filter(Boolean)
    .join(' ') || undefined;

  const hasDecorators = Boolean(leftIcon || rightElement);
  const isWrapped = Boolean(label || helperText || error || hasDecorators);

  const inputEl = (
    <input
      ref={ref}
      id={isWrapped ? inputId : id}
      type={type}
      aria-invalid={error ? true : props['aria-invalid']}
      aria-describedby={describedBy}
      className={cn(
        'flex h-11 w-full rounded-lg border border-input bg-surface-inset px-3.5 py-2 text-base text-foreground shadow-[var(--elev-xs)] transition-[border-color,background-color,box-shadow] duration-150 sm:text-sm',
        'placeholder:text-muted-foreground/80',
        'hover:border-border-strong',
        'focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'disabled:cursor-not-allowed disabled:opacity-55',
        'read-only:border-dashed read-only:bg-muted',
        error && 'border-destructive hover:border-destructive focus-visible:border-destructive focus-visible:ring-destructive',
        leftIcon && 'pl-10',
        rightElement && 'pr-10',
        className
      )}
      {...props}
    />
  );

  if (!isWrapped) {
    return inputEl;
  }

  return (
    <div className={cn('flex w-full flex-col gap-1.5', containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium leading-none text-foreground"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span
            className="pointer-events-none absolute left-3.5 flex items-center justify-center text-muted-foreground [&_svg]:size-4"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}
        {inputEl}
        {rightElement && (
          <span className="absolute right-2.5 flex items-center justify-center text-muted-foreground">
            {rightElement}
          </span>
        )}
      </div>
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
