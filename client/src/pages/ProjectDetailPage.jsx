import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Ban,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Crown,
  ExternalLink,
  Heart,
  Play,
  RefreshCw,
  Share2,
  Trophy,
  Users,
} from 'lucide-react';
import { getSubmissionByIdApi } from '@/api/submission.api';
import { getLeaderboardApi } from '@/api/judging.api';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ResponsiveModal } from '@/components/ui/responsive-modal';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { GeneratedBanner } from '@/components/hackathons/GeneratedBanner';

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'TM';

export function ProjectDetailPage() {
  const { id } = useParams();
  const toast = useToast();

  const [state, setState] = useState({ loading: true, submission: null, error: '' });
  const [leaderboardEntry, setLeaderboardEntry] = useState(null);
  const [relatedProjects, setRelatedProjects] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadProject = useCallback(async () => {
    setState({ loading: true, submission: null, error: '' });
    setLeaderboardEntry(null);
    setRelatedProjects([]);
    setSelectedIndex(0);
    try {
      const response = await getSubmissionByIdApi(id);
      const submission = response.data.submission;
      setState({ loading: false, submission, error: '' });

      const hackId =
        typeof submission.hackathon === 'object'
          ? submission.hackathon?.id || submission.hackathon?._id
          : submission.hackathon;
      if (hackId) {
        getLeaderboardApi(hackId)
          .then((lbRes) => {
            const list = lbRes?.data?.leaderboard || [];
            const match = list.find((item) => String(item.submission?.id) === String(submission.id));
            setLeaderboardEntry(match || null);
            setRelatedProjects(
              list
                .filter((item) => String(item.submission?.id) !== String(submission.id))
                .slice(0, 3)
            );
          })
          .catch(() => {
            // Unpublished leaderboard — stay quiet on public showcase
          });
      }
    } catch (err) {
      setState({
        loading: false,
        submission: null,
        error: err.message || 'Project not found.',
      });
    }
  }, [id]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const gallery = useMemo(() => {
    const sub = state.submission;
    if (!sub) return [];
    const items = [];
    if (sub.thumbnail?.url) {
      items.push({ url: sub.thumbnail.url, label: `${sub.title} cover`, key: 'cover' });
    }
    if (Array.isArray(sub.screenshots)) {
      sub.screenshots.forEach((shot, index) => {
        if (shot?.url) {
          items.push({
            url: shot.url,
            label: `${sub.title} screenshot ${index + 1}`,
            key: shot.publicId || `shot-${index}`,
          });
        }
      });
    }
    return items;
  }, [state.submission]);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Project link copied to clipboard.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.info(url);
    }
  };

  if (state.loading) {
    return (
      <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-72 w-full rounded-[28px]" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Skeleton className="h-80 rounded-[20px] lg:col-span-2" />
          <Skeleton className="h-80 rounded-[20px]" />
        </div>
      </div>
    );
  }

  if (state.error || !state.submission) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon={AlertCircle}
          title="Project unavailable"
          description={state.error || 'This project may still be a private draft or has been removed.'}
          action={
            <>
              <Button variant="secondary" onClick={loadProject}>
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

  const sub = state.submission;
  const hackathon = typeof sub.hackathon === 'object' ? sub.hackathon : null;
  const team = typeof sub.team === 'object' ? sub.team : null;
  const activeMedia = gallery[selectedIndex] || null;

  const prevMedia = () => setSelectedIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  const nextMedia = () => setSelectedIndex((prev) => (prev + 1) % gallery.length);

  return (
    <div className="mx-auto max-w-[1280px] space-y-8 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Top breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={hackathon?.slug ? `/hackathons/${hackathon.slug}` : '/hackathons'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          {hackathon?.title || 'Back to Hackathons'}
        </Link>

        <Button variant="secondary" size="sm" onClick={handleShare}>
          {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Link copied' : 'Share project'}
        </Button>
      </div>

      {sub.status === 'disqualified' && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-[20px] border border-destructive/30 bg-destructive-surface p-5 text-sm text-destructive"
        >
          <Ban className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Disqualified</p>
            <p className="mt-0.5">{sub.disqualificationReason || 'No reason provided.'}</p>
          </div>
        </div>
      )}

      {/* Showcase Hero Card */}
      <Card variant="hero" className="overflow-hidden">
        <div className="p-6 sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    sub.status === 'submitted'
                      ? 'success'
                      : sub.status === 'disqualified'
                        ? 'destructive'
                        : 'secondary'
                  }
                  className="capitalize"
                >
                  {sub.status}
                </Badge>
                {team?.name && (
                  <Badge variant="outline">Team {team.name}</Badge>
                )}
                {leaderboardEntry && (
                  <Badge variant="ember" className="font-mono tabular-nums">
                    <Trophy className="h-3 w-3" />
                    Rank #{leaderboardEntry.rank}
                  </Badge>
                )}
              </div>

              <div className="space-y-2">
                <h1 className="font-display text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-foreground">
                  {sub.title}
                </h1>
                {sub.tagline && (
                  <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                    {sub.tagline}
                  </p>
                )}
              </div>

              {sub.techStack?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {sub.techStack.map((item) => (
                    <Badge key={item} variant="secondary" size="sm">
                      {item}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="inline-flex">
                    <Button variant="secondary" disabled leftIcon={<Heart className="h-4 w-4" />}>
                      Upvote
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  Rankings use official judge scores on this event.
                </TooltipContent>
              </Tooltip>

              {sub.liveUrl && (
                <Button asChild>
                  <a href={sub.liveUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" />
                    Live Demo
                  </a>
                </Button>
              )}
              {sub.githubUrl && (
                <Button variant="secondary" asChild>
                  <a href={sub.githubUrl} target="_blank" rel="noopener noreferrer">
                    <Code2 className="h-4 w-4" />
                    Repository
                  </a>
                </Button>
              )}
              {sub.videoUrl && (
                <Button variant="secondary" asChild>
                  <a href={sub.videoUrl} target="_blank" rel="noopener noreferrer">
                    <Play className="h-4 w-4" />
                    Video
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Media Gallery */}
        <div className="border-t border-hairline bg-surface-inset p-4 sm:p-6">
          {activeMedia ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="group relative block aspect-[16/9] max-h-[480px] w-full overflow-hidden rounded-[20px] border border-hairline bg-card text-left cursor-zoom-in"
                aria-label="Open media in lightbox"
              >
                <img
                  src={activeMedia.url}
                  alt={activeMedia.label}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                />
              </button>

              {gallery.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-1">
                  {gallery.map((item, index) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setSelectedIndex(index)}
                      aria-label={`View media ${index + 1}`}
                      aria-pressed={index === selectedIndex}
                      className={cn(
                        'h-16 w-28 shrink-0 overflow-hidden rounded-[12px] border-2 transition-[border-color,opacity] cursor-pointer',
                        index === selectedIndex
                          ? 'border-primary opacity-100'
                          : 'border-transparent opacity-65 hover:opacity-100'
                      )}
                    >
                      <img src={item.url} alt="" className="h-full w-full object-cover" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="aspect-[16/7] w-full overflow-hidden rounded-[20px] border border-hairline">
              <GeneratedBanner seed={sub.id || sub.title} title={sub.title} />
            </div>
          )}
        </div>
      </Card>

      {/* Two-Column Body + Sidebar */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="font-display text-xl">About the Project</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                {sub.description || 'No description provided yet.'}
              </p>
            </CardContent>
          </Card>

          {sub.problemStatement && (
            <Card>
              <CardHeader>
                <CardTitle className="font-display text-xl">Problem Statement</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                  {sub.problemStatement}
                </p>
              </CardContent>
            </Card>
          )}

          {sub.solution && (
            <Card>
              <CardHeader>
                <CardTitle className="font-display text-xl">How We Built It</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                  {sub.solution}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Share Row */}
          <Card variant="inset">
            <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-primary">
                  <Share2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold text-foreground">
                    Share this showcase
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Copy the direct link to share with mentors, peers, or recruiters.
                  </p>
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={handleShare}>
                {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy link'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {hackathon && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  Hackathon
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link
                  to={hackathon.slug ? `/hackathons/${hackathon.slug}` : '/hackathons'}
                  className="group flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="font-display text-lg font-semibold text-foreground transition-colors group-hover:text-primary">
                      {hackathon.title}
                    </p>
                    {hackathon.theme && (
                      <p className="text-xs text-muted-foreground">{hackathon.theme}</p>
                    )}
                  </div>
                  <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                </Link>
                {hackathon.id && (
                  <Button variant="secondary" size="sm" className="w-full" asChild>
                    <Link to={`/hackathons/${hackathon.id}/leaderboard`}>
                      <Trophy className="h-3.5 w-3.5" />
                      View Leaderboard
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {leaderboardEntry && (
            <Card variant="featured">
              <CardHeader className="pb-3">
                <CardTitle className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-primary">
                  Judge Score Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-4xl font-semibold tracking-[-0.03em] text-foreground tabular-nums">
                    {Number(leaderboardEntry.averageScore).toFixed(2)}
                  </span>
                  <Badge variant="ember" className="font-mono">
                    #{leaderboardEntry.rank} overall
                  </Badge>
                </div>
                <p className="font-mono text-xs text-muted-foreground tabular-nums">
                  Evaluated by {leaderboardEntry.judgesCount} judge
                  {leaderboardEntry.judgesCount === 1 ? '' : 's'}
                </p>
              </CardContent>
            </Card>
          )}

          {team && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  <Users className="h-3.5 w-3.5 text-primary" />
                  Team {team.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3.5">
                {team.members?.map((member) => {
                  const profile = member.user;
                  return (
                    <div key={profile?.id || String(profile)} className="flex items-center gap-3">
                      <Avatar
                        src={profile?.avatar?.url}
                        alt={profile?.name}
                        seed={profile?.id || profile?.name}
                        fallback={getInitials(profile?.name)}
                        className="h-10 w-10"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {profile?.name || 'Member'}
                          </p>
                          {member.isLeader && (
                            <Crown className="h-3.5 w-3.5 shrink-0 text-primary" aria-label="Team leader" />
                          )}
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          {profile?.college || (profile?.githubUsername ? `@${profile.githubUsername}` : 'Builder')}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </aside>
      </div>

      {/* Related Projects */}
      {relatedProjects.length > 0 && (
        <section aria-labelledby="related-heading" className="space-y-5 border-t border-hairline pt-8">
          <h2 id="related-heading" className="font-display text-2xl font-semibold tracking-[-0.025em] text-foreground">
            More from {hackathon?.title || 'this event'}
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProjects.map((entry) => (
              <Link
                key={entry.submission.id}
                to={`/projects/${entry.submission.id}`}
                className="block focus-visible:outline-none"
              >
                <Card variant="interactive" className="h-full p-5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="mono" size="sm" className="tabular-nums">
                      #{entry.rank}
                    </Badge>
                    <span className="font-mono text-sm font-bold text-primary tabular-nums">
                      {Number(entry.averageScore).toFixed(2)}
                    </span>
                  </div>
                  <h3 className="mt-3 line-clamp-1 font-display text-lg font-semibold text-foreground">
                    {entry.submission.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">Team {entry.team?.name}</p>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      <ResponsiveModal
        open={lightboxOpen && Boolean(activeMedia)}
        onClose={() => setLightboxOpen(false)}
        title={activeMedia ? `Media ${selectedIndex + 1} of ${gallery.length}` : ''}
        className="sm:max-w-4xl"
      >
        {activeMedia && (
          <div className="space-y-4">
            <img
              src={activeMedia.url}
              alt={activeMedia.label}
              className="max-h-[70vh] w-full rounded-[16px] border border-hairline object-contain bg-surface-inset"
            />
            {gallery.length > 1 && (
              <div className="flex items-center justify-between">
                <Button variant="secondary" size="sm" onClick={prevMedia}>
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {selectedIndex + 1} / {gallery.length}
                </span>
                <Button variant="secondary" size="sm" onClick={nextMedia}>
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        )}
      </ResponsiveModal>
    </div>
  );
}
