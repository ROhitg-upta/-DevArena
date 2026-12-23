import { Link } from 'react-router-dom';
import { Calendar, Globe, MapPin, Trophy, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { StatusBadge } from './StatusBadge';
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

export function HackathonCard({ hackathon, showStatus = false, footer = null }) {
  const organizerName =
    typeof hackathon.organizer === 'object' ? hackathon.organizer?.name : 'Organizer';

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-colors hover:border-primary/40">
      <Link
        to={`/hackathons/${hackathon.slug}`}
        className="relative block aspect-[16/9] w-full overflow-hidden bg-muted"
      >
        {hackathon.banner?.url ? (
          <img
            src={optimizeCloudinaryUrl(hackathon.banner.url, { width: 800 })}
            alt={hackathon.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/25 via-primary/10 to-secondary text-primary">
            <Trophy className="h-10 w-10 opacity-60" />
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {showStatus ? (
            <StatusBadge status={hackathon.status} />
          ) : (
            <StatusBadge status={hackathon.timeframe} />
          )}
          <Badge variant="outline" className="bg-background/85 capitalize backdrop-blur-sm">
            {hackathon.mode === 'online' ? (
              <Globe className="h-3 w-3" />
            ) : (
              <MapPin className="h-3 w-3" />
            )}
            {hackathon.mode}
          </Badge>
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-primary">{hackathon.theme}</p>
          <Link to={`/hackathons/${hackathon.slug}`}>
            <h3 className="line-clamp-1 text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
              {hackathon.title}
            </h3>
          </Link>
          <p className="line-clamp-2 text-sm text-muted-foreground">{hackathon.description}</p>
        </div>

        <dl className="mt-auto grid grid-cols-2 gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-primary" />
            <dd className="truncate">{formatDate(hackathon.startDate)}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <Trophy className="h-3.5 w-3.5 shrink-0 text-primary" />
            <dd className="truncate font-medium text-foreground">
              {formatPrize(hackathon.prizePool)}
            </dd>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 shrink-0 text-primary" />
            <dd>
              {hackathon.minTeamSize === hackathon.maxTeamSize
                ? `${hackathon.maxTeamSize} / team`
                : `${hackathon.minTeamSize}–${hackathon.maxTeamSize} / team`}
            </dd>
          </div>
          <div className="truncate text-right">by {organizerName}</div>
        </dl>

        {hackathon.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {hackathon.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[11px] font-normal">
                #{tag}
              </Badge>
            ))}
          </div>
        )}

        {footer && <div className="border-t border-border pt-3">{footer}</div>}
      </div>
    </Card>
  );
}
