import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  Globe,
  MapPin,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Tag,
  Trophy,
  Users,
} from 'lucide-react';
import { getHackathonBySlugApi } from '@/api/hackathon.api';
import { useAuth } from '@/hooks/useAuth';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { StatusBadge } from '@/components/hackathons/StatusBadge';
import { RegistrationPanel } from '@/components/teams/RegistrationPanel';
import { AnnouncementsFeed } from '@/components/announcements/AnnouncementsFeed';
import { optimizeCloudinaryUrl } from '@/lib/cloudinaryUrl';

const formatDateTime = (value) => {
  if (!value) return 'TBD';
  return new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'OR';

export function HackathonDetailPage() {
  const { slug } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const [state, setState] = useState({ loading: true, hackathon: null, error: '' });

  const loadHackathon = useCallback(async () => {
    setState({ loading: true, hackathon: null, error: '' });
    try {
      const response = await getHackathonBySlugApi(slug);
      setState({ loading: false, hackathon: response.data?.hackathon || null, error: '' });
    } catch (err) {
      setState({
        loading: false,
        hackathon: null,
        error: err.message || 'Hackathon not found.',
      });
    }
  }, [slug]);

  useEffect(() => {
    loadHackathon();
  }, [loadHackathon]);

  useEffect(() => {
    if (!state.loading && state.hackathon && location.hash === '#announcements') {
      const target = document.getElementById('announcements');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [state.loading, state.hackathon, location.hash]);

  if (state.loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <div className="h-5 w-32 animate-pulse rounded bg-muted" />
        <div className="aspect-[16/7] w-full animate-pulse rounded-xl bg-muted" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-64 animate-pulse rounded-xl bg-muted lg:col-span-2" />
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  if (state.error || !state.hackathon) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={AlertCircle}
          title="Hackathon unavailable"
          description={state.error || 'This hackathon may have been removed or is still a private draft.'}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="outline" onClick={loadHackathon}>
                <RefreshCw className="h-4 w-4" />
                Retry
              </Button>
              <Button asChild>
                <Link to="/hackathons">Browse Hackathons</Link>
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  const hackathon = state.hackathon;
  const organizer = typeof hackathon.organizer === 'object' ? hackathon.organizer : null;
  const canManage =
    user &&
    (user.role === 'admin' || (organizer && String(organizer.id) === String(user.id)));

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/hackathons"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Hackathons
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {(hackathon.resultsPublished || canManage) && (
            <Button variant="outline" size="sm" asChild>
              <Link to={`/hackathons/${hackathon.id}/leaderboard`}>
                <Trophy className="h-3.5 w-3.5" />
                Leaderboard
              </Link>
            </Button>
          )}
          {canManage && (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link to="/dashboard/hackathons">Dashboard</Link>
              </Button>
              <Button size="sm" asChild>
                <Link to={`/dashboard/hackathons/${hackathon.slug}/edit`}>
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="relative aspect-[16/9] w-full bg-muted sm:aspect-[21/8]">
          {hackathon.banner?.url ? (
            <img
              src={optimizeCloudinaryUrl(hackathon.banner.url, { width: 1400 })}
              alt={hackathon.title}
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/25 via-primary/10 to-secondary text-primary">
              <Trophy className="h-14 w-14 opacity-60" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background/85 via-background/20 to-transparent" />
          <div className="absolute right-5 bottom-5 left-5 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={hackathon.status} />
              <StatusBadge status={hackathon.timeframe} />
              <Badge variant="outline" className="bg-background/80 capitalize backdrop-blur-sm">
                {hackathon.mode === 'online' ? (
                  <Globe className="h-3 w-3" />
                ) : (
                  <MapPin className="h-3 w-3" />
                )}
                {hackathon.mode}
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              {hackathon.title}
            </h1>
            <p className="text-sm font-medium text-primary">{hackathon.theme}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>About this hackathon</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">
                {hackathon.description}
              </p>

              {hackathon.tags?.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                  {hackathon.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rules & Guidelines</CardTitle>
            </CardHeader>
            <CardContent>
              {hackathon.rules?.length > 0 ? (
                <ol className="space-y-2.5 text-sm text-muted-foreground">
                  {hackathon.rules.map((rule, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                        {index + 1}
                      </span>
                      <span className="pt-0.5 leading-relaxed">{rule}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No rules have been added yet. Rules are required before publishing.
                </p>
              )}
            </CardContent>
          </Card>

          <AnnouncementsFeed hackathon={hackathon} canManage={Boolean(canManage)} />
        </div>

        <div className="space-y-6">
          <RegistrationPanel hackathon={hackathon} onRegistrationChange={loadHackathon} />

          <Card>
            <CardHeader>
              <CardTitle>Key Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Prize Pool</p>
                  <p className="text-base font-bold text-foreground">
                    {hackathon.prizePool > 0
                      ? `$${Number(hackathon.prizePool).toLocaleString()}`
                      : 'Swag & Certificates'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Registration Deadline</p>
                  <p className="font-medium text-foreground">
                    {formatDateTime(hackathon.registrationDeadline)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Event Schedule</p>
                  <p className="font-medium text-foreground">
                    {formatDateTime(hackathon.startDate)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    to {formatDateTime(hackathon.endDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Team Size</p>
                  <p className="font-medium text-foreground">
                    {hackathon.minTeamSize === hackathon.maxTeamSize
                      ? `${hackathon.maxTeamSize} member(s)`
                      : `${hackathon.minTeamSize}–${hackathon.maxTeamSize} members`}
                  </p>
                </div>
              </div>

              {(hackathon.mode === 'offline' || hackathon.mode === 'hybrid') && hackathon.venue && (
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Venue</p>
                    <p className="font-medium text-foreground">{hackathon.venue}</p>
                  </div>
                </div>
              )}

              <div className="rounded-lg border border-border bg-muted/40 p-3 text-center text-xs text-muted-foreground tabular-nums">
                <span className="font-semibold text-foreground">
                  {hackathon.registrationCount}
                </span>{' '}
                participant{hackathon.registrationCount === 1 ? '' : 's'} registered
              </div>
            </CardContent>
          </Card>

          {organizer && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Organizer
                </CardTitle>
              </CardHeader>
              <CardContent className="flex items-center gap-3">
                <Avatar
                  src={organizer.avatar?.url}
                  alt={organizer.name}
                  fallback={getInitials(organizer.name)}
                  className="h-11 w-11"
                />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{organizer.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {organizer.college || 'DevArena Host'}
                  </p>
                  {organizer.githubUsername && (
                    <p className="truncate text-xs text-primary">@{organizer.githubUsername}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
