import { cn } from '@/lib/utils';
import { ScrollSectionLabel } from '@/components/ui/kinetic-text';

export function SectionHeading({
  index,
  overline,
  title,
  description,
  align = 'left',
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3',
        align === 'center' && 'items-center text-center',
        className
      )}
    >
      {(overline || index) && (
        <ScrollSectionLabel index={index} label={overline} />
      )}
      <h2 className="font-display text-[clamp(1.625rem,3vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-foreground">
        {title}
      </h2>
      {description && (
        <p className="max-w-[65ch] text-base leading-[1.6] text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}
