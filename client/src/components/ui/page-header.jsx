import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PageHeader({
  breadcrumbs = [],
  overline,
  title,
  badge,
  description,
  actions,
  className,
}) {
  return (
    <header
      className={cn(
        'flex flex-col gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end sm:justify-between',
        className
      )}
    >
      <div className="min-w-0 space-y-2">
        {breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <Fragment key={`${crumb.label}-${index}`}>
                  {crumb.to && !isLast ? (
                    <Link
                      to={crumb.to}
                      className="rounded transition-colors hover:text-foreground"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className={cn(isLast && 'font-medium text-foreground')}>
                      {crumb.label}
                    </span>
                  )}
                  {!isLast && (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </Fragment>
              );
            })}
          </nav>
        )}

        {overline && (
          <p className="font-overline text-primary">{overline}</p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-[clamp(1.75rem,3.2vw,2.5rem)] font-bold leading-[1.1] tracking-[-0.03em] text-foreground">
            {title}
          </h1>
          {badge}
        </div>

        {description && (
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>
      )}
    </header>
  );
}
