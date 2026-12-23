import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  Check,
  Code2,
  Copy,
  Crown,
  ExternalLink,
  Play,
  RefreshCw,
  Trophy,
  Users,
} from 'lucide-react';
import { getSubmissionByIdApi } from '@/api/submission.api';
import { useToast } from '@/context/ToastContext';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ResponsiveModal } from '@/components/ui/responsive-modal';
import { EmptyState } from '@/components/hackathons/EmptyState';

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
  const [lightboxShot, setLightboxShot] = useState(null);
  const [copied, setCopied] = useState(false);

  const loadProject = useCallback(async () => {
    setState({ loading: true, submission: null, error: '' });
    try {
      const response = await getSubmissionByIdApi(id);
      setState({ loading: false, submission: response.data.submission, error: '' });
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

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Project link copied!');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.info(url);
    }
  };

  if (state.loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <div className="h-5 w-32 animate-pulse rounded bg-muted" />
        <div className="aspect-[16/8] w-full animate-pulse rounded-xl bg-muted" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-64 animate-pulse rounded-xl bg-muted lg:col-span-2" />
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  if (state.error || !state.submission) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={AlertCircle}
          title="Project unavailable"
          description={
            state.error ||
            'This project may still be a private draft or has been removed.'
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="outline" onClick={loadProject}>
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

  const sub = state.submission;
  const hackathon = typeof sub.hackathon === 'object' ? sub.hackathon : null;
  const team = typeof sub.team === 'object' ? sub.team : null;

  return (
    <div className="animate-page-in mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {hackathon?.slug ? (
          <Link
            to={`/hackathons/${hackathon.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            {hackathon.title}
          </Link>
        ) : (
          <Link
            to="/hackathons"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Hackathons
          </Link>
        )}

        <Button variant="outline" size="sm" onClick={handleShare}>
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Link copied' : 'Share project'}
        </Button>
      </div>

      {sub.status === 'disqualified' && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/35 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <Ban className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Disqualified</p>
            <p>{sub.disqualificationReason || 'No reason provided.'}</p>
          </div>
        </div>
      )}

      <Card className="overflow-hidden">
        {sub.thumbnail?.url && (
          <div className="aspect-[16/9] max-h-[420px] w-full bg-muted">
            <img
              src={sub.thumbnail.url}
              alt={sub.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <CardHeader className="space-y-3">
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
            {hackathon?.theme && (
              <Badge variant="outline" className="gap-1">
                <Trophy className="h-3 w-3 text-primary" />
                {hackathon.theme}
              </Badge>
            )}
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">{sub.title}</h1>
            {sub.tagline && (
              <p className="text-base text-muted-foreground sm:text-lg">{sub.tagline}</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {sub.liveUrl && (
              <Button size="sm" asChild>
                <a href={sub.liveUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Live Demo
                </a>
              </Button>
            )}
            {sub.githubUrl && (
              <Button size="sm" variant="outline" asChild>
                <a href={sub.githubUrl} target="_blank" rel="noopener noreferrer">
                  <Code2 className="h-3.5 w-3.5" />
                  Source Code
                </a>
              </Button>
            )}
            {sub.videoUrl && (
              <Button size="sm" variant="outline" asChild>
                <a href={sub.videoUrl} target="_blank" rel="noopener noreferrer">
                  <Play className="h-3.5 w-3.5" />
                  Demo Video
                </a>
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {sub.problemStatement && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Problem</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {sub.problemStatement}
                </p>
              </CardContent>
            </Card>
          )}

          {sub.solution && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Solution</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {sub.solution}
                </p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-base">About the Project</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {sub.description || 'No description added yet.'}
              </p>
            </CardContent>
          </Card>

          {sub.screenshots?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Screenshots</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {sub.screenshots.map((shot, index) => (
                    <button
                      key={shot.publicId}
                      type="button"
                      onClick={() => setLightboxShot({ ...shot, index })}
                      className="overflow-hidden rounded-lg border border-border bg-muted text-left transition-opacity hover:opacity-90 cursor-pointer"
                    >
                      <img
                        src={shot.url}
                        alt={`${sub.title} screenshot ${index + 1}`}
                        className="aspect-[16/10] w-full object-cover"
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <aside className="space-y-6">
          {sub.techStack?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Built With</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-1.5">
                {sub.techStack.map((item) => (
                  <Badge key={item} variant="secondary">
                    {item}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          )}

          {team && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Users className="h-4 w-4 text-primary" />
                  Team {team.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {team.members?.map((member) => {
                  const profile = member.user;
                  return (
                    <div key={profile?.id || String(profile)} className="flex items-center gap-3">
                      <Avatar
                        src={profile?.avatar?.url}
                        alt={profile?.name}
                        fallback={getInitials(profile?.name)}
                        className="h-9 w-9"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-medium text-foreground">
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

      <ResponsiveModal
        open={Boolean(lightboxShot)}
        onClose={() => setLightboxShot(null)}
        title={lightboxShot ? `Screenshot ${lightboxShot.index + 1}` : ''}
        className="sm:max-w-3xl"
      >
        {lightboxShot && (
          <img
            src={lightboxShot.url}
            alt={`Screenshot ${lightboxShot.index + 1}`}
            className="w-full rounded-lg border border-border object-contain"
          />
        )}
      </ResponsiveModal>
    </div>
  );
}
