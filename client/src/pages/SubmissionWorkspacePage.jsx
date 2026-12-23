import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Ban,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Lock,
  Plus,
  Send,
  X,
} from 'lucide-react';
import {
  createSubmissionApi,
  getSubmissionByIdApi,
  submitProjectApi,
  updateSubmissionApi,
} from '@/api/submission.api';
import { getTeamByIdApi } from '@/api/team.api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ResponsiveModal } from '@/components/ui/responsive-modal';
import { CountdownTimer } from '@/components/hackathons/CountdownTimer';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { CompletenessMeter } from '@/components/submissions/CompletenessMeter';
import { ProjectPreviewCard } from '@/components/submissions/ProjectPreviewCard';
import { ScreenshotGallery } from '@/components/submissions/ScreenshotGallery';
import { ThumbnailUploader } from '@/components/submissions/ThumbnailUploader';

const STEPS = [
  { id: 1, title: 'Basics' },
  { id: 2, title: 'Problem & Solution' },
  { id: 3, title: 'Links' },
  { id: 4, title: 'Media' },
  { id: 5, title: 'Review' },
];

const EMPTY_FORM = {
  title: '',
  tagline: '',
  description: '',
  problemStatement: '',
  solution: '',
  techStack: [],
  githubUrl: '',
  liveUrl: '',
  videoUrl: '',
};

const computeLocalChecklist = (form, teamSize, minTeamSize) => {
  const isGithubRepo = (raw) => {
    try {
      const u = new URL(raw);
      return (
        (u.hostname === 'github.com' || u.hostname === 'www.github.com') &&
        u.pathname.split('/').filter(Boolean).length === 2
      );
    } catch {
      return false;
    }
  };
  const isHttp = (raw) => {
    try {
      const u = new URL(raw);
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch {
      return false;
    }
  };
  const isVideo = (raw) => {
    if (!raw) return true;
    try {
      const h = new URL(raw).hostname.toLowerCase();
      return h.includes('youtube.com') || h === 'youtu.be' || h.includes('loom.com');
    } catch {
      return false;
    }
  };

  const checks = [
    { key: 'title', label: 'Project title (3–100 chars)', complete: form.title.trim().length >= 3 },
    { key: 'tagline', label: 'Short tagline (max 120 chars)', complete: form.tagline.trim().length > 0 },
    { key: 'description', label: 'Description (100–5000 chars)', complete: form.description.trim().length >= 100 },
    { key: 'problemStatement', label: 'Problem statement', complete: form.problemStatement.trim().length > 0 },
    { key: 'solution', label: 'Solution overview', complete: form.solution.trim().length > 0 },
    { key: 'techStack', label: 'Tech stack (1–15 items)', complete: form.techStack.length >= 1 },
    { key: 'githubUrl', label: 'Valid GitHub repository URL', complete: isGithubRepo(form.githubUrl) },
    { key: 'liveUrl', label: 'Valid live demo URL (http/https)', complete: isHttp(form.liveUrl) },
    { key: 'videoUrl', label: 'Valid demo video URL (optional)', optional: true, complete: isVideo(form.videoUrl) },
    { key: 'teamSize', label: `Team meets minimum size (${minTeamSize})`, complete: teamSize >= minTeamSize },
  ];
  const required = checks.filter((c) => !c.optional);
  const done = required.filter((c) => c.complete).length;
  return {
    percent: Math.round((done / required.length) * 100),
    isReady: checks.every((c) => c.complete),
    checks,
    missing: checks.filter((c) => !c.complete).map((c) => c.label),
  };
};

export function SubmissionWorkspacePage({ mediaSlot = null, previewSlot = null }) {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const teamIdParam = searchParams.get('teamId') || '';

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submission, setSubmission] = useState(null);
  const [contextTeam, setContextTeam] = useState(null);
  const [step, setStep] = useState(1);
  const [techInput, setTechInput] = useState('');

  const [form, setForm] = useState(EMPTY_FORM);
  const [saveState, setSaveState] = useState('idle');
  const [formError, setFormError] = useState('');
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const hasHydratedRef = useRef(false);
  const lastSavedSnapshotRef = useRef('');

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      if (id) {
        const response = await getSubmissionByIdApi(id);
        const sub = response.data.submission;
        setSubmission(sub);
        setContextTeam(typeof sub.team === 'object' ? sub.team : null);
        const initial = {
          title: sub.title || '',
          tagline: sub.tagline || '',
          description: sub.description || '',
          problemStatement: sub.problemStatement || '',
          solution: sub.solution || '',
          techStack: Array.isArray(sub.techStack) ? sub.techStack : [],
          githubUrl: sub.githubUrl || '',
          liveUrl: sub.liveUrl || '',
          videoUrl: sub.videoUrl || '',
        };
        setForm(initial);
        lastSavedSnapshotRef.current = JSON.stringify(initial);
        hasHydratedRef.current = true;
      } else if (teamIdParam) {
        const response = await getTeamByIdApi(teamIdParam);
        setContextTeam(response.data.team);
        hasHydratedRef.current = true;
      } else {
        setLoadError('Open this workspace from your team page to start or edit a submission.');
      }
    } catch (err) {
      setLoadError(err.message || 'Could not load submission workspace.');
    } finally {
      setLoading(false);
    }
  }, [id, teamIdParam]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const hackathon = submission?.hackathon || contextTeam?.hackathon || null;
  const team = contextTeam || (typeof submission?.team === 'object' ? submission.team : null);
  const isLeader = Boolean(team && user && String(team.leaderId) === String(user.id));
  const isDeadlinePassed = Boolean(
    hackathon?.endDate && new Date() > new Date(hackathon.endDate)
  );
  const isReadOnly = Boolean(
    submission?.isReadOnly ||
      isDeadlinePassed ||
      submission?.status === 'disqualified' ||
      (team && !isLeader)
  );

  const checklist = useMemo(
    () =>
      computeLocalChecklist(
        form,
        team?.memberCount ?? team?.members?.length ?? 0,
        hackathon?.minTeamSize ?? 1
      ),
    [form, team, hackathon]
  );

  const persistDraft = useCallback(
    async (nextForm, { silent = false } = {}) => {
      if (isReadOnly) return;
      if (nextForm.title.trim().length < 3) return;

      const snapshot = JSON.stringify(nextForm);
      if (submission && snapshot === lastSavedSnapshotRef.current) return;

      setSaveState('saving');
      if (!silent) setFormError('');

      try {
        if (!submission) {
          if (!hackathon?.id || !team?.id) return;
          const response = await createSubmissionApi({
            hackathonId: hackathon.id,
            teamId: team.id,
            ...nextForm,
          });
          const created = response.data.submission;
          setSubmission(created);
          lastSavedSnapshotRef.current = snapshot;
          setSaveState('saved');
          navigate(`/submissions/${created.id}/edit`, { replace: true });
        } else {
          const response = await updateSubmissionApi(submission.id, nextForm);
          setSubmission(response.data.submission);
          lastSavedSnapshotRef.current = snapshot;
          setSaveState('saved');
        }
      } catch (err) {
        setSaveState('error');
        if (!silent) {
          setFormError(err.message || 'Could not save draft.');
          toast.error(err.message || 'Failed to save changes.');
        }
      }
    },
    [isReadOnly, submission, hackathon, team, navigate, toast]
  );

  // Debounced auto-save for existing draft submissions only (submitted projects save explicitly)
  useEffect(() => {
    if (!hasHydratedRef.current || !submission || submission.status !== 'draft' || isReadOnly) {
      return undefined;
    }
    const snapshot = JSON.stringify(form);
    if (snapshot === lastSavedSnapshotRef.current) return undefined;

    const timer = setTimeout(() => {
      persistDraft(form, { silent: true });
    }, 1500);

    return () => clearTimeout(timer);
  }, [form, submission, isReadOnly, persistDraft]);

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (formError) setFormError('');
  };

  const addTech = () => {
    const clean = techInput.trim();
    if (!clean) return;
    if (form.techStack.length >= 15) {
      setFormError('Tech stack cannot exceed 15 items.');
      return;
    }
    if (!form.techStack.includes(clean)) {
      setField('techStack', [...form.techStack, clean.slice(0, 40)]);
    }
    setTechInput('');
  };

  const handleFinalSubmit = async () => {
    if (!submission) {
      await persistDraft(form);
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      await persistDraft(form);
      const response = await submitProjectApi(submission.id);
      setSubmission(response.data.submission);
      setSubmitModalOpen(false);
      setJustSubmitted(true);
      toast.success('Project submitted successfully!');
    } catch (err) {
      setSubmitModalOpen(false);
      setFormError(err.message || 'Could not submit project.');
      toast.error(err.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const shareUrl = submission ? `${window.location.origin}/projects/${submission.id}` : '';

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      toast.success('Project link copied!');
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      toast.info(shareUrl);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <div className="h-8 w-64 animate-pulse rounded bg-muted" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-96 animate-pulse rounded-xl bg-muted lg:col-span-2" />
          <div className="h-72 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={AlertCircle}
          title="Submission workspace unavailable"
          description={loadError}
          action={
            <Button asChild>
              <Link to="/teams">Go to My Teams</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (justSubmitted && submission) {
    return (
      <div className="animate-page-in mx-auto max-w-xl px-4 py-16 sm:px-6">
        <Card className="text-center">
          <CardHeader className="items-center space-y-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </span>
            <CardTitle className="text-2xl">Project submitted!</CardTitle>
            <CardDescription>
              "{submission.title}" is now live for judging. You can keep editing until the hackathon deadline.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-2.5">
              <input
                type="text"
                readOnly
                value={shareUrl}
                aria-label="Shareable project URL"
                className="min-w-0 flex-1 bg-transparent px-1 text-xs text-foreground outline-none"
              />
              <Button size="sm" variant="outline" onClick={copyShareUrl}>
                {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedLink ? 'Copied' : 'Copy'}
              </Button>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button asChild>
                <Link to={`/projects/${submission.id}`}>
                  View public page
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" onClick={() => setJustSubmitted(false)}>
                Continue editing
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="animate-page-in mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <Link
            to="/teams"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Teams
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {submission ? 'Submission Workspace' : 'Start Project Submission'}
            </h1>
            {submission && (
              <Badge
                variant={
                  submission.status === 'submitted'
                    ? 'success'
                    : submission.status === 'disqualified'
                      ? 'destructive'
                      : 'secondary'
                }
                className="capitalize"
              >
                {submission.status}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {hackathon?.title || 'Hackathon'} · Team {team?.name || '—'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {hackathon?.endDate && <CountdownTimer deadline={hackathon.endDate} />}
          {saveState === 'saving' && (
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" />
              Saving...
            </span>
          )}
          {saveState === 'saved' && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
              <Check className="h-3.5 w-3.5" />
              Saved just now
            </span>
          )}
          {submission?.status === 'submitted' && (
            <Button variant="outline" size="sm" asChild>
              <Link to={`/projects/${submission.id}`}>
                View public page
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </Button>
          )}
        </div>
      </div>

      {submission?.status === 'disqualified' && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/35 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <Ban className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="space-y-0.5">
            <p className="font-semibold">This submission was disqualified</p>
            <p className="text-destructive/90">
              Reason: {submission.disqualificationReason || 'No reason provided.'}
            </p>
          </div>
        </div>
      )}

      {isReadOnly && submission?.status !== 'disqualified' && (
        <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
          <Lock className="h-4 w-4 shrink-0" />
          <span>
            {!isLeader && team
              ? 'Read-only view: only the team leader can edit or submit this project.'
              : 'Read-only: the submission deadline has passed.'}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="space-y-4">
              <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5" aria-label="Submission steps">
                {STEPS.map((item) => {
                  const active = step === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setStep(item.id)}
                        className={cn(
                          'flex w-full items-center gap-1.5 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer',
                          active
                            ? 'border-primary bg-primary/10 text-foreground'
                            : 'border-border bg-background text-muted-foreground hover:text-foreground'
                        )}
                      >
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-bold">
                          {item.id}
                        </span>
                        <span className="truncate">{item.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </CardHeader>

            <CardContent className="space-y-5">
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                >
                  {formError}
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="sub-title">Project Title</Label>
                    <Input
                      id="sub-title"
                      placeholder="e.g. PulseBoard"
                      value={form.title}
                      onChange={(e) => setField('title', e.target.value)}
                      disabled={isReadOnly}
                      maxLength={100}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="sub-tagline">Tagline</Label>
                      <span className="text-xs text-muted-foreground">{form.tagline.length}/120</span>
                    </div>
                    <Input
                      id="sub-tagline"
                      placeholder="One-line pitch explaining what your project does"
                      value={form.tagline}
                      onChange={(e) => setField('tagline', e.target.value)}
                      disabled={isReadOnly}
                      maxLength={120}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="sub-description">Full Description</Label>
                      <span className="text-xs text-muted-foreground">
                        {form.description.length}/5000 (min 100)
                      </span>
                    </div>
                    <Textarea
                      id="sub-description"
                      placeholder="Walk judges through what you built, architecture decisions, and key outcomes..."
                      value={form.description}
                      onChange={(e) => setField('description', e.target.value)}
                      disabled={isReadOnly}
                      className="min-h-[160px]"
                      maxLength={5000}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sub-tech">Tech Stack ({form.techStack.length}/15)</Label>
                    {!isReadOnly && (
                      <div className="flex gap-2">
                        <Input
                          id="sub-tech"
                          placeholder="e.g. React, Express, MongoDB"
                          value={techInput}
                          onChange={(e) => setTechInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addTech();
                            }
                          }}
                        />
                        <Button type="button" variant="outline" onClick={addTech}>
                          <Plus className="h-4 w-4" />
                          Add
                        </Button>
                      </div>
                    )}
                    {form.techStack.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {form.techStack.map((item) => (
                          <Badge key={item} variant="secondary" className="gap-1 pr-1.5">
                            {item}
                            {!isReadOnly && (
                              <button
                                type="button"
                                onClick={() =>
                                  setField(
                                    'techStack',
                                    form.techStack.filter((t) => t !== item)
                                  )
                                }
                                aria-label={`Remove ${item}`}
                                className="rounded-full p-0.5 hover:bg-muted cursor-pointer"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            )}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="sub-problem">Problem Statement</Label>
                      <span className="text-xs text-muted-foreground">
                        {form.problemStatement.length}/1000
                      </span>
                    </div>
                    <Textarea
                      id="sub-problem"
                      placeholder="What specific problem does your project solve?"
                      value={form.problemStatement}
                      onChange={(e) => setField('problemStatement', e.target.value)}
                      disabled={isReadOnly}
                      className="min-h-[120px]"
                      maxLength={1000}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="sub-solution">Solution</Label>
                      <span className="text-xs text-muted-foreground">
                        {form.solution.length}/2000
                      </span>
                    </div>
                    <Textarea
                      id="sub-solution"
                      placeholder="How does your project solve it better than existing alternatives?"
                      value={form.solution}
                      onChange={(e) => setField('solution', e.target.value)}
                      disabled={isReadOnly}
                      className="min-h-[150px]"
                      maxLength={2000}
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="sub-github">GitHub Repository URL</Label>
                    <Input
                      id="sub-github"
                      type="url"
                      placeholder="https://github.com/owner/repository"
                      value={form.githubUrl}
                      onChange={(e) => setField('githubUrl', e.target.value)}
                      disabled={isReadOnly}
                    />
                    <p className="text-xs text-muted-foreground">
                      Must point directly to a repository (not a profile or issue link).
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sub-live">Live Demo URL</Label>
                    <Input
                      id="sub-live"
                      type="url"
                      placeholder="https://your-project.example.com"
                      value={form.liveUrl}
                      onChange={(e) => setField('liveUrl', e.target.value)}
                      disabled={isReadOnly}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sub-video">Demo Video URL (optional)</Label>
                    <Input
                      id="sub-video"
                      type="url"
                      placeholder="https://youtu.be/... or https://www.loom.com/share/..."
                      value={form.videoUrl}
                      onChange={(e) => setField('videoUrl', e.target.value)}
                      disabled={isReadOnly}
                    />
                    <p className="text-xs text-muted-foreground">
                      YouTube or Loom links only.
                    </p>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-6">
                  {mediaSlot ? (
                    typeof mediaSlot === 'function'
                      ? mediaSlot({
                          submission,
                          setSubmission,
                          isReadOnly,
                          onSaveDraftFirst: () => persistDraft(form),
                        })
                      : mediaSlot
                  ) : (
                    <>
                      <ThumbnailUploader
                        submission={submission}
                        onUploaded={setSubmission}
                        isReadOnly={isReadOnly}
                        onRequireDraft={() => persistDraft(form)}
                      />
                      <div className="border-t border-border pt-5">
                        <ScreenshotGallery
                          submission={submission}
                          onUpdated={setSubmission}
                          isReadOnly={isReadOnly}
                        />
                      </div>
                    </>
                  )}
                </div>
              )}

              {step === 5 && (
                <div className="space-y-4">
                  <CompletenessMeter checklist={checklist} />
                  {!isReadOnly && (
                    <div className="rounded-lg border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
                      {submission?.status === 'submitted'
                        ? 'Your project is already submitted. Click Save changes to update it before the deadline.'
                        : checklist.isReady
                          ? 'Everything looks complete! Submit your project when ready.'
                          : 'Complete the missing items above before submitting your final project.'}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={step === 1}
                  onClick={() => setStep((prev) => Math.max(1, prev - 1))}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>

                <div className="flex flex-wrap items-center gap-2">
                  {!isReadOnly && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={saveState === 'saving' || form.title.trim().length < 3}
                      onClick={() => persistDraft(form)}
                    >
                      {submission?.status === 'submitted' ? 'Save changes' : 'Save draft'}
                    </Button>
                  )}

                  {step < 5 ? (
                    <Button type="button" onClick={() => setStep((prev) => Math.min(5, prev + 1))}>
                      Next
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    !isReadOnly &&
                    submission?.status !== 'submitted' && (
                      <span
                        title={
                          !checklist.isReady
                            ? 'Complete all required fields before submitting'
                            : undefined
                        }
                      >
                        <Button
                          type="button"
                          disabled={!checklist.isReady || !submission || submitting}
                          onClick={() => setSubmitModalOpen(true)}
                        >
                          <Send className="h-4 w-4" />
                          Submit Project
                        </Button>
                      </span>
                    )
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4">
          <CompletenessMeter checklist={checklist} />
          {previewSlot ? (
            typeof previewSlot === 'function'
              ? previewSlot({ form, submission, team })
              : previewSlot
          ) : (
            <ProjectPreviewCard form={form} submission={submission} team={team} />
          )}
        </aside>
      </div>

      <ResponsiveModal
        open={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        closeDisabled={submitting}
        title="Submit final project?"
        description="Your project will become publicly visible on DevArena and eligible for judging. You can still edit details before the deadline."
      >
        <div className="space-y-4">
          <CompletenessMeter checklist={checklist} />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              disabled={submitting}
              onClick={() => setSubmitModalOpen(false)}
            >
              Cancel
            </Button>
            <Button disabled={submitting} onClick={handleFinalSubmit}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Confirm & Submit'
              )}
            </Button>
          </div>
        </div>
      </ResponsiveModal>
    </div>
  );
}
