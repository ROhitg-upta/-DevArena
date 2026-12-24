import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bookmark, Calendar, Globe, MapPin, Trophy, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { StatusBadge } from './StatusBadge';
import { GeneratedBanner } from './GeneratedBanner';
import { optimizeCloudinaryUrl } from '@/lib/cloudinaryUrl';

const formatDate = (value) => {
  if (!value) return 'TBD';
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatPrize = (amount = 0) => {
  const value = Number(amount) || 0;
  if (value <= 0) return 'Swag & Certs';
  return `$${value.toLocaleString()}`;
};

export function HackathonCard({
  hackathon,
  showStatus = false,
  featured = false,
  bookmarked = false,
  onToggleBookmark,
  footer = null,
}) {
  const bannerUrl = hackathon.banner?.url || '';
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [bannerUrl]);

  const organizerName =
    typeof hackathon.organizer === 'object' ? hackathon.organizer?.name : 'DevArena Host';

  return (
    <Card
      variant={featured ? 'featured' : 'interactive'}
      className={cn(
        'group flex h-full flex-col overflow-hidden transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-[3px] hover:shadow-[var(--elev-md)]',
        featured ? 'rounded-[28px]' : 'rounded-[20px]'
      )}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
        <Link
          to={`/hackathons/${hackathon.slug}`}
          className="block h-full w-full focus-visible:outline-none"
          aria-label={`View ${hackathon.title}`}
        >
          {bannerUrl && !imgFailed ? (
            <img
              src={optimizeCloudinaryUrl(bannerUrl, { width: featured ? 1200 : 800 })}
              alt={`${hackathon.title} hackathon banner`}
              width={1600}
              height={900}
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <GeneratedBanner seed={hackathon.slug || hackathon.title} title={hackathon.title} />
          )}
        </Link>

        {/* Top-left Status & Mode */}
        <div className="pointer-events-none absolute top-3.5 left-3.5 flex flex-wrap items-center gap-1.5">
          {showStatus ? (
            <StatusBadge
              status={hackathon.status}
              className="border-hairline bg-card/90 shadow-xs backdrop-blur-md"
            />
          ) : (
            <StatusBadge
              status={hackathon.timeframe}
              className="border-hairline bg-card/90 shadow-xs backdrop-blur-md"
            />
          )}
          <Badge
            variant="outline"
            className="border-hairline bg-card/85 capitalize text-foreground shadow-xs backdrop-blur-md"
          >
            {hackathon.mode === 'online' ? (
              <Globe className="h-3 w-3" strokeWidth={1.75} />
            ) : (
              <MapPin className="h-3 w-3" strokeWidth={1.75} />
            )}
            {hackathon.mode}
          </Badge>
        </div>

        {/* Top-right Bookmark */}
        {onToggleBookmark && (
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onToggleBookmark(hackathon);
            }}
            aria-label={bookmarked ? `Remove ${hackathon.title} bookmark` : `Bookmark ${hackathon.title}`}
            aria-pressed={bookmarked}
            className={cn(
              'absolute top-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-card/90 text-foreground shadow-xs backdrop-blur-md transition-[background-color,color,transform] hover:scale-105 cursor-pointer',
              bookmarked && 'border-primary/40 bg-accent text-primary'
            )}
          >
            <Bookmark
              className="h-4 w-4"
              strokeWidth={1.75}
              fill={bookmarked ? 'currentColor' : 'none'}
            />
          </button>
        )}
      </div>

      <div className={cn('flex flex-1 flex-col gap-3.5', featured ? 'p-6 sm:p-7' : 'p-5')}>
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-primary">
                {hackathon.theme || 'Hackathon'}
              </p>
              <Link to={`/hackathons/${hackathon.slug}`} className="block focus-visible:outline-none">
                <h3
                  className={cn(
                    'line-clamp-1 font-display font-semibold tracking-[-0.025em] text-foreground transition-colors group-hover:text-primary',
                    featured ? 'text-2xl sm:text-[26px]' : 'text-lg'
                  )}
                >
                  {hackathon.title}
                </h3>
              </Link>
            </div>
            <Link
              to={`/hackathons/${hackathon.slug}`}
              aria-hidden="true"
              tabIndex={-1}
              className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-[background-color,color,transform] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-primary group-hover:text-primary-foreground"
            >
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>

          <p className={cn('text-sm leading-relaxed text-muted-foreground', featured ? 'line-clamp-2' : 'line-clamp-1')}>
            {hackathon.description}
          </p>
        </div>

        {/* Meta row */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-hairline pt-4 text-xs text-muted-foreground">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
              {formatDate(hackathon.startDate)}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <Users className="h-3.5 w-3.5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
              {Number(hackathon.registrationCount || 0)} joined
            </span>
            {featured && (
              <span className="hidden font-mono text-[11px] sm:inline">
                {hackathon.minTeamSize === hackathon.maxTeamSize
                  ? `${hackathon.maxTeamSize} / team`
                  : `${hackathon.minTeamSize}–${hackathon.maxTeamSize} / team`}
              </span>
            )}
          </div>

          <Badge variant="ember" size="sm" className="font-mono font-semibold tabular-nums">
            <Trophy className="h-3 w-3" strokeWidth={2} />
            {formatPrize(hackathon.prizePool)}
          </Badge>
        </div>

        {hackathon.tags?.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {hackathon.tags.slice(0, featured ? 4 : 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground"
              >
                #{tag}
              </span>
            ))}
            <span className="ml-auto truncate text-[11px] text-muted-foreground">
              by {organizerName}
            </span>
          </div>
        )}

        {footer && <div className="border-t border-hairline pt-3">{footer}</div>}
      </div>
    </Card>
  );
}
