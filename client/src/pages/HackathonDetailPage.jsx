import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Lock,
  MapPin,
  Medal,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Tag,
  Trophy,
  Users,
} from 'lucide-react';
import { getHackathonBySlugApi } from '@/api/hackathon.api';
import { getLeaderboardApi } from '@/api/judging.api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { GeneratedBanner } from '@/components/hackathons/GeneratedBanner';
import { StatusBadge } from '@/components/hackathons/StatusBadge';
import { RegistrationPanel } from '@/components/teams/RegistrationPanel';
import { AnnouncementsFeed } from '@/components/announcements/AnnouncementsFeed';
import { LeaderboardView } from '@/components/judging/LeaderboardView';
import { optimizeCloudinaryUrl } from '@/lib/cloudinaryUrl';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'rules', label: 'Rules' },
  { id: 'prizes', label: 'Prizes' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'teams', label: 'Teams' },
  { id: 'announcements', label: 'Announcements' },
  { id: 'leaderboard', label: 'Leaderboard' },
];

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
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const toast = useToast();

  const rawTab = searchParams.get('tab') || (location.hash === '#announcements' ? 'announcements' : 'overview');
  const activeTab = TABS.some((t) => t.id === rawTab) ? rawTab : 'overview';

  const [state, setState] = useState({ loading: true, hackathon: null, error: '' });
  const [bannerFailed, setBannerFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lbState, setLbState] = useState({ loading: false, entries: [], status: 0, error: '' });

  const bannerUrl = state.hackathon?.banner?.url || '';
  useEffect(() => {
    setBannerFailed(false);
  }, [bannerUrl]);

  const setActiveTab = (tabId) => {
    const next = new URLSearchParams(searchParams);
    if (tabId === 'overview') next.delete('tab');
    else next.set('tab', tabId);
    setSearchParams(next, { replace: true });
  };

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
    if (activeTab !== 'leaderboard' || !state.hackathon?.id) return undefined;
    let active = true;
    setLbState({ loading: true, entries: [], status: 0, error: '' });
    getLeaderboardApi(state.hackathon.id)
      .then((res) => {
        if (!active) return;
        setLbState({
          loading: false,
          entries: res.data?.leaderboard || [],
          status: 200,
          error: '',
        });
      })
      .catch((err) => {
        if (!active) return;
        setLbState({
          loading: false,
          entries: [],
          status: err.status || 500,
          error: err.message || 'Leaderboard unavailable.',
        });
      });
    return () => {
      active = false;
    };
  }, [activeTab, state.hackathon?.id]);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Event link copied to clipboard.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.info(url);
    }
  };

  const scrollToRegister = () => {
    document.getElementById('registration-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  if (state.loading) {
    return (
      <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="aspect-[16/9] max-h-[540px] w-full rounded-[28px]" />
        <Skeleton className="h-12 w-full rounded-full" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Skeleton className="h-72 rounded-[20px] lg:col-span-2" />
          <Skeleton className="h-72 rounded-[28px]" />
        </div>
      </div>
    );
  }

  if (state.error || !state.hackathon) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <EmptyState
          icon={AlertCircle}
          title="Hackathon unavailable"
          description={state.error || 'This hackathon may have been removed or is still a private draft.'}
          action={
            <>
              <Button variant="secondary" onClick={loadHackathon}>
                <RefreshCw className="h-4 w-4" />
                Retry
              </Button>
              <Button variant="primary" asChild>
                <Link to="/hackathons">Browse Hackathons</Link>
              </Button>
            </>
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
  const prizePool = Number(hackathon.prizePool || 0);

  const scheduleItems = [
    {
      title: 'Registration Deadline',
      time: formatDateTime(hackathon.registrationDeadline),
      detail: 'Final cutoff to register and lock your team roster.',
      done: new Date() > new Date(hackathon.registrationDeadline),
    },
    {
      title: 'Hackathon Kickoff',
      time: formatDateTime(hackathon.startDate),
      detail: `Building starts (${hackathon.mode}${hackathon.venue ? ` · ${hackathon.venue}` : ''}).`,
      done: new Date() > new Date(hackathon.startDate),
    },
    {
      title: 'Submissions & Judging',
      time: formatDateTime(hackathon.endDate),
      detail: 'Final projects locked for weighted rubric evaluation.',
      done: new Date() > new Date(hackathon.endDate),
    },
    {
      title: 'Results Published',
      time: hackathon.resultsPublished ? 'Live now' : 'Following review',
      detail: 'Official leaderboard and team scores revealed.',
      done: Boolean(hackathon.resultsPublished),
    },
  ];

  const prizeTiers = [
    {
      rank: '1st Place',
      icon: Trophy,
      amount: prizePool > 0 ? `$${Math.round(prizePool * 0.5).toLocaleString()}` : 'Winner Trophy',
      note: prizePool > 0 ? '50% of total pool' : 'Grand Champion',
      perks: ['Featured on DevArena showcase', 'Verified winner badge', 'Top rubric honors'],
      tone: 'border-amber-500/40 bg-card',
    },
    {
      rank: '2nd Place',
      icon: Medal,
      amount: prizePool > 0 ? `$${Math.round(prizePool * 0.3).toLocaleString()}` : 'Runner-Up Award',
      note: prizePool > 0 ? '30% of total pool' : 'Finalist Honors',
      perks: ['Leaderboard podium placement', 'Judge feedback report', 'Certificate of merit'],
      tone: 'border-slate-400/40 bg-card',
    },
    {
      rank: '3rd Place',
      icon: Award,
      amount: prizePool > 0 ? `$${Math.round(prizePool * 0.2).toLocaleString()}` : 'Special Mention',
      note: prizePool > 0 ? '20% of total pool' : 'Community Favorite',
      perks: ['Podium recognition', 'Public showcase card', 'Certificate of merit'],
      tone: 'border-orange-500/35 bg-card',
    },
  ];

  return (
    <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-8 pb-28 sm:px-6 sm:py-10 lg:px-8 lg:pb-16">
      {/* Top Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/hackathons"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          Back to Hackathons
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {(hackathon.resultsPublished || canManage) && (
            <Button variant="secondary" size="sm" asChild>
              <Link to={`/hackathons/${hackathon.id}/leaderboard`}>
                <Trophy className="h-3.5 w-3.5" />
                Full Leaderboard
              </Link>
            </Button>
          )}
          {canManage && (
            <>
              <Button variant="secondary" size="sm" asChild>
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

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-[28px] border border-hairline bg-card shadow-[var(--elev-md)]">
        <div className="relative aspect-[16/9] max-h-[540px] w-full bg-muted">
          {bannerUrl && !bannerFailed ? (
            <img
              src={optimizeCloudinaryUrl(bannerUrl, { width: 1600 })}
              alt={`${hackathon.title} hackathon banner`}
              width={1600}
              height={900}
              fetchPriority="high"
              decoding="async"
              onError={() => setBannerFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <GeneratedBanner seed={hackathon.slug || hackathon.title} title={hackathon.title} />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
          />
          <div className="absolute right-5 bottom-5 left-5 space-y-2.5 sm:right-8 sm:bottom-8 sm:left-8">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={hackathon.status} className="bg-card/95 backdrop-blur-md" />
              <StatusBadge status={hackathon.timeframe} className="bg-card/95 backdrop-blur-md" />
              <Badge className="border-white/20 bg-white/15 capitalize text-white backdrop-blur-md">
                {hackathon.mode === 'online' ? (
                  <Globe className="h-3 w-3" />
                ) : (
                  <MapPin className="h-3 w-3" />
                )}
                {hackathon.mode}
              </Badge>
            </div>
            <h1 className="font-display text-[clamp(1.75rem,4.4vw,3.25rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-white">
              {hackathon.title}
            </h1>
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#ff9b7a]">
              {hackathon.theme}
            </p>
          </div>
        </div>
      </div>

      {/* Sticky Tab Navigation */}
      <div className="glass-nav sticky top-[64px] z-30 -mx-4 overflow-x-auto px-4 sm:mx-0 sm:rounded-full sm:border sm:border-hairline sm:px-2">
        <div className="flex w-max items-center gap-1 py-1.5" role="tablist" aria-label="Event sections">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer',
                  active
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-foreground-secondary hover:bg-secondary hover:text-foreground'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Body Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {activeTab === 'overview' && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="font-display text-xl">About this hackathon</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                    {hackathon.description}
                  </p>
                  {hackathon.tags?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 border-t border-hairline pt-4">
                      <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                      {hackathon.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" size="sm">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="font-display text-base">Who should join</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-muted-foreground">
                    <p>Builders, designers, product engineers, and student teams passionate about {hackathon.theme || 'shipping real software'}.</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="font-display text-base">Requirements</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1.5 text-sm text-muted-foreground">
                    <p>
                      Team size:{' '}
                      <strong className="text-foreground">
                        {hackathon.minTeamSize === hackathon.maxTeamSize
                          ? `${hackathon.maxTeamSize} member(s)`
                          : `${hackathon.minTeamSize}–${hackathon.maxTeamSize} members`}
                      </strong>
                    </p>
                    <p className="capitalize">
                      Format: <strong className="text-foreground">{hackathon.mode}</strong>
                      {hackathon.venue ? ` · ${hackathon.venue}` : ''}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </>
          )}

          {activeTab === 'rules' && (
            <Card>
              <CardHeader>
                <CardTitle className="font-display text-xl">Rules & Guidelines</CardTitle>
              </CardHeader>
              <CardContent>
                {hackathon.rules?.length > 0 ? (
                  <ol className="space-y-3 text-sm text-muted-foreground">
                    {hackathon.rules.map((rule, index) => (
                      <li key={index} className="flex items-start gap-3.5 rounded-[14px] border border-hairline bg-muted p-3.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-xs font-semibold text-primary tabular-nums">
                          {index + 1}
                        </span>
                        <span className="pt-0.5 leading-relaxed text-foreground-secondary">{rule}</span>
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
          )}

          {activeTab === 'prizes' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {prizeTiers.map(({ rank, icon: Icon, amount, note, perks, tone }) => (
                  <Card key={rank} className={cn('overflow-hidden shadow-[var(--elev-sm)]', tone)}>
                    <CardContent className="space-y-4 p-6">
                      <Icon className="h-6 w-6 text-primary" strokeWidth={1.75} />
                      <div>
                        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
                          {rank}
                        </p>
                        <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.03em] text-foreground tabular-nums">
                          {amount}
                        </p>
                        <p className="text-xs text-muted-foreground">{note}</p>
                      </div>
                      <ul className="space-y-1.5 border-t border-hairline pt-3 text-xs text-muted-foreground">
                        {perks.map((perk) => (
                          <li key={perk} className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
                            <span>{perk}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
              {prizePool > 0 && (
                <p className="text-xs text-muted-foreground">
                  Suggested 50 / 30 / 20 split of the published ${prizePool.toLocaleString()} total prize pool.
                </p>
              )}
            </div>
          )}

          {activeTab === 'schedule' && (
            <Card>
              <CardHeader>
                <CardTitle className="font-display text-xl">Event Schedule</CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="relative space-y-6 border-l border-border-strong pl-6">
                  {scheduleItems.map((item) => (
                    <li key={item.title} className="relative space-y-1">
                      <span
                        className={cn(
                          'absolute top-1 -left-[31px] flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-card',
                          item.done ? 'bg-success-solid' : 'bg-primary'
                        )}
                        aria-hidden="true"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-base font-semibold text-foreground">
                          {item.title}
                        </h3>
                        <span className="font-mono text-xs text-muted-foreground tabular-nums">
                          {item.time}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{item.detail}</p>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          )}

          {activeTab === 'teams' && (
            <Card>
              <CardHeader>
                <CardTitle className="font-display text-xl">Teams & Participation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <strong className="font-mono text-foreground tabular-nums">
                    {hackathon.registrationCount}
                  </strong>{' '}
                  participant{hackathon.registrationCount === 1 ? '' : 's'} registered for this
                  hackathon. Teams support{' '}
                  <strong className="text-foreground">
                    {hackathon.minTeamSize === hackathon.maxTeamSize
                      ? hackathon.maxTeamSize
                      : `${hackathon.minTeamSize}–${hackathon.maxTeamSize}`}
                  </strong>{' '}
                  members with unique 6-character invite codes.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="primary" size="sm" asChild>
                    <Link to="/teams">Open My Teams</Link>
                  </Button>
                  {canManage && (
                    <Button variant="secondary" size="sm" asChild>
                      <Link to={`/dashboard/hackathons/${hackathon.id}/teams`}>
                        Manage All Teams
                      </Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'announcements' && (
            <AnnouncementsFeed hackathon={hackathon} canManage={Boolean(canManage)} />
          )}

          {activeTab === 'leaderboard' && (
            <>
              {lbState.loading ? (
                <Skeleton className="h-64 w-full rounded-[20px]" />
              ) : lbState.status === 403 ? (
                <EmptyState
                  icon={Lock}
                  title="Results not published yet"
                  description="Rankings will unlock here once the organizer finishes judging and publishes official results."
                />
              ) : lbState.error ? (
                <EmptyState
                  icon={AlertCircle}
                  title="Could not load leaderboard"
                  description={lbState.error}
                />
              ) : lbState.entries.length === 0 ? (
                <EmptyState
                  icon={Trophy}
                  title="No ranked submissions yet"
                  description="Scores appear here automatically as judges finalize evaluations."
                />
              ) : (
                <LeaderboardView entries={lbState.entries} showFilters={false} />
              )}
            </>
          )}
        </div>

        {/* Sticky Desktop Right Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-[132px] lg:self-start">
          <RegistrationPanel
            hackathon={hackathon}
            onRegistrationChange={loadHackathon}
            onShare={handleShare}
            copied={copied}
          />

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Key Dates
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
                <div>
                  <p className="text-xs text-muted-foreground">Registration closes</p>
                  <p className="font-medium text-foreground">
                    {formatDateTime(hackathon.registrationDeadline)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
                <div>
                  <p className="text-xs text-muted-foreground">Event window</p>
                  <p className="font-medium text-foreground">{formatDateTime(hackathon.startDate)}</p>
                  <p className="text-xs text-muted-foreground">
                    to {formatDateTime(hackathon.endDate)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {organizer && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  Organizer
                </CardTitle>
              </CardHeader>
              <CardContent className="flex items-center gap-3.5">
                <Avatar
                  src={organizer.avatar?.url}
                  alt={organizer.name}
                  seed={organizer.id || organizer.name}
                  fallback={getInitials(organizer.name)}
                  className="h-12 w-12"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-semibold text-foreground">
                    {organizer.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {organizer.college || 'DevArena Host'}
                  </p>
                  {organizer.githubUsername && (
                    <a
                      href={`https://github.com/${organizer.githubUsername}`}
                      target="_blank"
                      rel="noreferrer"
                      className="truncate font-mono text-xs text-primary hover:underline"
                    >
                      @{organizer.githubUsername}
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>

      {/* Mobile Sticky Registration Bar */}
      <div className="glass-nav fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-hairline px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-semibold text-foreground">
            {prizePool > 0 ? `$${prizePool.toLocaleString()} prizes` : hackathon.title}
          </p>
          <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {hackathon.registrationCount} joined
          </p>
        </div>
        <Button size="sm" onClick={scrollToRegister}>
          Register
        </Button>
      </div>
    </div>
  );
}
