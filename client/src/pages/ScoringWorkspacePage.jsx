import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Code2,
  ExternalLink,
  Loader2,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
} from 'lucide-react';
import {
  getJudgeSubmissionWorkspaceApi,
  reopenJudgeScoreApi,
  saveJudgeScoreApi,
  submitJudgeScoreApi,
} from '@/api/judging.api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ResponsiveModal } from '@/components/ui/responsive-modal';
import { ConfirmDialog } from '@/components/hackathons/ConfirmDialog';
import { EmptyState } from '@/components/hackathons/EmptyState';

const computeWeightedPreview = (criteria, valuesByCriterion) => {
  const raw = criteria.reduce((sum, criterion) => {
    const val = Number(valuesByCriterion[criterion.id]?.value ?? 0);
    const max = Number(criterion.maxScore) || 1;
    const weight = Number(criterion.weight) || 0;
    return sum + (val / max) * weight;
  }, 0);
  return Math.round((raw + Number.EPSILON) * 100) / 100;
};

export function ScoringWorkspacePage() {
  const { submissionId } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin = user?.role === 'admin';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [workspace, setWorkspace] = useState(null);
  const [values, setValues] = useState({});
  const [overallFeedback, setOverallFeedback] = useState('');
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reopening, setReopening] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [lightboxShot, setLightboxShot] = useState(null);

  const hydrateScores = useCallback((rubric, existingScore) => {
    const map = {};
    const scoreByCid = new Map(
      (existingScore?.scores || []).map((entry) => [entry.criterionId, entry])
    );
    for (const c of rubric?.criteria || []) {
      const existing = scoreByCid.get(c.id);
      map[c.id] = {
        value: existing !== undefined ? Number(existing.value) : 0,
        comment: existing?.comment || '',
      };
    }
    setValues(map);
    setOverallFeedback(existingScore?.feedback || '');
  }, []);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getJudgeSubmissionWorkspaceApi(submissionId);
      setWorkspace(response.data);
      hydrateScores(response.data.rubric, response.data.score);
    } catch (err) {
      setError(err.message || 'Could not load scoring workspace.');
    } finally {
      setLoading(false);
    }
  }, [submissionId, hydrateScores]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const criteria = workspace?.rubric?.criteria || [];
  const existingScore = workspace?.score || null;
  const isSubmitted = existingScore?.status === 'submitted';

  const weightedPreview = useMemo(
    () => computeWeightedPreview(criteria, values),
    [criteria, values]
  );

  const updateValue = (criterion, rawVal) => {
    const max = Number(criterion.maxScore) || 10;
    let num = Number(rawVal);
    if (Number.isNaN(num)) num = 0;
    num = Math.max(0, Math.min(max, num));
    setValues((prev) => ({
      ...prev,
      [criterion.id]: {
        value: num,
        comment: prev[criterion.id]?.comment || '',
      },
    }));
  };

  const updateComment = (criterionId, comment) => {
    setValues((prev) => ({
      ...prev,
      [criterionId]: {
        value: prev[criterionId]?.value ?? 0,
        comment,
      },
    }));
  };

  const buildPayload = () => ({
    scores: criteria.map((c) => ({
      criterionId: c.id,
      value: Number(values[c.id]?.value ?? 0),
      comment: String(values[c.id]?.comment || '').trim(),
    })),
    feedback: overallFeedback.trim(),
  });

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      const response = await saveJudgeScoreApi(submissionId, buildPayload());
      setWorkspace((prev) => ({ ...prev, score: response.data.score }));
      toast.success('Score draft saved.');
      return response.data.score;
    } catch (err) {
      toast.error(err.message || 'Could not save score draft.');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitFinal = async () => {
    setSubmitting(true);
    try {
      const saved = await saveJudgeScoreApi(submissionId, buildPayload());
      const scoreId = saved.data.score.id;
      const submitted = await submitJudgeScoreApi(scoreId);
      setWorkspace((prev) => ({ ...prev, score: submitted.data.score }));
      setConfirmSubmitOpen(false);
      toast.success('Final score submitted! It is now locked.');
    } catch (err) {
      setConfirmSubmitOpen(false);
      toast.error(err.message || 'Could not submit final score.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReopen = async () => {
    if (!existingScore?.id) return;
    setReopening(true);
    try {
      const response = await reopenJudgeScoreApi(existingScore.id);
      setWorkspace((prev) => ({ ...prev, score: response.data.score }));
      toast.success('Score reopened as draft.');
    } catch (err) {
      toast.error(err.message || 'Could not reopen score.');
    } finally {
      setReopening(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <div className="h-6 w-44 animate-pulse rounded bg-muted" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-96 animate-pulse rounded-xl bg-muted lg:col-span-2" />
          <div className="h-72 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  if (error || !workspace) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={AlertCircle}
          title="Cannot open scoring workspace"
          description={error || 'Workspace unavailable.'}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="outline" onClick={loadWorkspace}>
                <RefreshCw className="h-4 w-4" />
                Retry
              </Button>
              <Button asChild>
                <Link to="/judge">Back to Dashboard</Link>
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  const { submission, hackathon } = workspace;

  return (
    <div className="animate-page-in mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <Link
            to="/judge"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Judge Dashboard
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{submission.title}</h1>
            <Badge variant={isSubmitted ? 'success' : existingScore ? 'warning' : 'outline'}>
              {isSubmitted ? 'Submitted' : existingScore ? 'Draft saved' : 'Not started'}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {hackathon.title} · Team {typeof submission.team === 'object' ? submission.team.name : '—'}
          </p>
        </div>

        {isSubmitted && isAdmin && (
          <Button variant="outline" size="sm" disabled={reopening} onClick={handleReopen}>
            {reopening ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCcw className="h-3.5 w-3.5" />}
            Reopen score (Admin)
          </Button>
        )}
      </div>

      {isSubmitted && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400"
        >
          <Lock className="h-4 w-4 shrink-0" />
          <span>
            This evaluation has been submitted and is read-only. Only an admin can reopen it.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="overflow-hidden">
            {submission.thumbnail?.url && (
              <div className="aspect-[16/8] w-full bg-muted">
                <img
                  src={submission.thumbnail.url}
                  alt={submission.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <CardHeader className="space-y-3">
              {submission.tagline && (
                <CardDescription className="text-sm text-foreground/90">
                  {submission.tagline}
                </CardDescription>
              )}
              <div className="flex flex-wrap gap-2">
                {submission.liveUrl && (
                  <Button size="sm" asChild>
                    <a href={submission.liveUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-3.5 w-3.5" />
                      Live Demo
                    </a>
                  </Button>
                )}
                {submission.githubUrl && (
                  <Button size="sm" variant="outline" asChild>
                    <a href={submission.githubUrl} target="_blank" rel="noopener noreferrer">
                      <Code2 className="h-3.5 w-3.5" />
                      Repository
                    </a>
                  </Button>
                )}
                {submission.videoUrl && (
                  <Button size="sm" variant="outline" asChild>
                    <a href={submission.videoUrl} target="_blank" rel="noopener noreferrer">
                      <Play className="h-3.5 w-3.5" />
                      Demo Video
                    </a>
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              {submission.problemStatement && (
                <div>
                  <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-foreground">
                    Problem
                  </h3>
                  <p className="whitespace-pre-line leading-relaxed">{submission.problemStatement}</p>
                </div>
              )}
              {submission.solution && (
                <div>
                  <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-foreground">
                    Solution
                  </h3>
                  <p className="whitespace-pre-line leading-relaxed">{submission.solution}</p>
                </div>
              )}
              {submission.screenshots?.length > 0 && (
                <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-3">
                  {submission.screenshots.map((shot, idx) => (
                    <button
                      key={shot.publicId}
                      type="button"
                      onClick={() => setLightboxShot({ ...shot, idx })}
                      className="overflow-hidden rounded-lg border border-border bg-muted cursor-pointer"
                    >
                      <img
                        src={shot.url}
                        alt={`Screenshot ${idx + 1}`}
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <section className="space-y-4" aria-labelledby="rubric-scoring-heading">
            <h2 id="rubric-scoring-heading" className="text-lg font-semibold tracking-tight">
              Rubric Scoring
            </h2>

            {criteria.map((criterion) => {
              const entry = values[criterion.id] || { value: 0, comment: '' };
              const contribution =
                Math.round(
                  (((Number(entry.value) / Number(criterion.maxScore)) * Number(criterion.weight)) +
                    Number.EPSILON) *
                    100
                ) / 100;

              return (
                <Card key={criterion.id}>
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-base">{criterion.name}</CardTitle>
                        {criterion.description && (
                          <CardDescription className="mt-1 text-xs">
                            {criterion.description}
                          </CardDescription>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">Weight {criterion.weight}%</Badge>
                        <Badge variant="outline" className="tabular-nums">
                          +{contribution.toFixed(2)} pts
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <input
                        type="range"
                        min={0}
                        max={criterion.maxScore}
                        step={0.5}
                        disabled={isSubmitted}
                        value={entry.value}
                        onChange={(e) => updateValue(criterion, e.target.value)}
                        aria-label={`${criterion.name} score slider`}
                        className="h-2 w-full flex-1 cursor-pointer appearance-none rounded-full bg-secondary accent-primary disabled:cursor-not-allowed disabled:opacity-50"
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <Input
                          type="number"
                          min={0}
                          max={criterion.maxScore}
                          step={0.5}
                          disabled={isSubmitted}
                          value={entry.value}
                          onChange={(e) => updateValue(criterion, e.target.value)}
                          aria-label={`${criterion.name} numeric score`}
                          className="w-20 text-center tabular-nums"
                        />
                        <span className="text-xs text-muted-foreground tabular-nums">
                          / {criterion.maxScore}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor={`crit-fb-${criterion.id}`} className="text-xs">
                        Criterion feedback (optional)
                      </Label>
                      <Textarea
                        id={`crit-fb-${criterion.id}`}
                        value={entry.comment}
                        disabled={isSubmitted}
                        maxLength={500}
                        placeholder="Short note justifying this score..."
                        className="min-h-[64px] text-xs"
                        onChange={(e) => updateComment(criterion.id, e.target.value)}
                      />
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Overall Feedback</CardTitle>
                <CardDescription className="text-xs">
                  Optional summary of strengths and areas for improvement (max 1000 chars).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={overallFeedback}
                  disabled={isSubmitted}
                  maxLength={1000}
                  placeholder="Share constructive feedback for the team..."
                  className="min-h-[110px]"
                  onChange={(e) => setOverallFeedback(e.target.value)}
                />
                <p className="mt-1.5 text-right text-xs text-muted-foreground tabular-nums">
                  {overallFeedback.length}/1000
                </p>
              </CardContent>
            </Card>
          </section>
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Score Summary</CardTitle>
              <CardDescription className="text-xs">
                Live weighted total preview
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="rounded-xl border border-border bg-muted/40 p-4 text-center">
                <p className="text-xs font-medium text-muted-foreground">Weighted total</p>
                <p className="mt-1 text-4xl font-bold tracking-tight text-primary tabular-nums">
                  {weightedPreview.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">out of 100.00</p>
              </div>

              <ul className="space-y-2.5 text-xs">
                {criteria.map((c) => {
                  const val = Number(values[c.id]?.value ?? 0);
                  const pct = Number(c.maxScore) > 0 ? (val / Number(c.maxScore)) * 100 : 0;
                  return (
                    <li key={c.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-muted-foreground">{c.name}</span>
                        <span className="shrink-0 font-medium text-foreground tabular-nums">
                          {val}/{c.maxScore}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-primary transition-[width] duration-150"
                          style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>

              {!isSubmitted ? (
                <div className="space-y-2 border-t border-border pt-4">
                  <Button
                    variant="outline"
                    className="w-full"
                    disabled={saving || submitting}
                    onClick={handleSaveDraft}
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Save draft
                  </Button>
                  <Button
                    className="w-full"
                    disabled={saving || submitting}
                    onClick={() => setConfirmSubmitOpen(true)}
                  >
                    <Send className="h-4 w-4" />
                    Submit final score
                  </Button>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-1.5 border-t border-border pt-4 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Evaluation finalized
                </div>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmSubmitOpen}
        title="Submit final score?"
        description={`You are submitting a weighted score of ${weightedPreview.toFixed(2)} / 100. Once submitted, this evaluation becomes read-only unless reopened by an admin.`}
        confirmLabel="Submit score"
        loading={submitting}
        onConfirm={handleSubmitFinal}
        onClose={() => setConfirmSubmitOpen(false)}
      />

      <ResponsiveModal
        open={Boolean(lightboxShot)}
        onClose={() => setLightboxShot(null)}
        title={lightboxShot ? `Screenshot ${lightboxShot.idx + 1}` : ''}
        className="sm:max-w-3xl"
      >
        {lightboxShot && (
          <img
            src={lightboxShot.url}
            alt={`Screenshot ${lightboxShot.idx + 1}`}
            className="w-full rounded-lg border border-border object-contain"
          />
        )}
      </ResponsiveModal>
    </div>
  );
}
