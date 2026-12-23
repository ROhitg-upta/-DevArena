import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  GripVertical,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { getRubricApi, saveRubricApi } from '@/api/judging.api';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { EmptyState } from '@/components/hackathons/EmptyState';

const makeKey = () => `crit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const hydrateCriteria = (items = []) =>
  items.map((item) => ({
    key: item.id || makeKey(),
    id: item.id || undefined,
    name: item.name || '',
    description: item.description || '',
    maxScore: item.maxScore ?? 10,
    weight: item.weight ?? 0,
  }));

export function RubricBuilderPage() {
  const { hackathonId } = useParams();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [defaults, setDefaults] = useState([]);
  const [criteria, setCriteria] = useState([]);
  const [isPublished, setIsPublished] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [submittedScoreCount, setSubmittedScoreCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [dragIndex, setDragIndex] = useState(null);

  const loadRubric = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getRubricApi(hackathonId);
      const data = response.data || {};
      const defaultItems = data.defaults || [];
      setDefaults(defaultItems);
      setIsLocked(Boolean(data.isLocked));
      setSubmittedScoreCount(Number(data.submittedScoreCount || 0));

      if (data.rubric) {
        setCriteria(hydrateCriteria(data.rubric.criteria));
        setIsPublished(Boolean(data.rubric.isPublished));
      } else {
        setCriteria(hydrateCriteria(defaultItems));
        setIsPublished(false);
      }
    } catch (err) {
      setError(err.message || 'Could not load rubric.');
    } finally {
      setLoading(false);
    }
  }, [hackathonId]);

  useEffect(() => {
    loadRubric();
  }, [loadRubric]);

  const totalWeight = Number(
    criteria.reduce((sum, item) => sum + (Number(item.weight) || 0), 0).toFixed(2)
  );
  const weightValid = Math.abs(totalWeight - 100) < 0.001;
  const weightDiff = Number((100 - totalWeight).toFixed(2));

  const updateCriterion = (key, field, value) => {
    setCriteria((prev) =>
      prev.map((item) => (item.key === key ? { ...item, [field]: value } : item))
    );
    if (validationError) setValidationError('');
  };

  const addCriterion = () => {
    if (criteria.length >= 15) {
      setValidationError('Rubric cannot exceed 15 criteria.');
      return;
    }
    setCriteria((prev) => [
      ...prev,
      {
        key: makeKey(),
        name: '',
        description: '',
        maxScore: 10,
        weight: weightDiff > 0 ? weightDiff : 5,
      },
    ]);
  };

  const removeCriterion = (key) => {
    if (criteria.length <= 1) {
      setValidationError('At least one criterion is required.');
      return;
    }
    setCriteria((prev) => prev.filter((item) => item.key !== key));
    if (validationError) setValidationError('');
  };

  const moveCriterion = (fromIdx, toIdx) => {
    if (isLocked || fromIdx === toIdx || toIdx < 0 || toIdx >= criteria.length) return;
    setCriteria((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const handleSave = async (publishState = isPublished) => {
    if (isLocked) return;

    const seenNames = new Set();
    for (const item of criteria) {
      const cleanName = item.name.trim();
      if (cleanName.length < 2) {
        setValidationError('Every criterion needs a name of at least 2 characters.');
        return;
      }
      if (seenNames.has(cleanName.toLowerCase())) {
        setValidationError(`Duplicate criterion name: "${cleanName}".`);
        return;
      }
      seenNames.add(cleanName.toLowerCase());

      const max = Number(item.maxScore);
      const wt = Number(item.weight);
      if (!Number.isInteger(max) || max < 1 || max > 100) {
        setValidationError(`Max score for "${cleanName}" must be a whole number from 1 to 100.`);
        return;
      }
      if (Number.isNaN(wt) || wt < 1 || wt > 100) {
        setValidationError(`Weight for "${cleanName}" must be between 1 and 100.`);
        return;
      }
    }

    if (!weightValid) {
      setValidationError(`Criteria weights must sum to 100% (currently ${totalWeight}%).`);
      return;
    }

    setSaving(true);
    setValidationError('');
    try {
      const response = await saveRubricApi(hackathonId, {
        isPublished: publishState,
        criteria: criteria.map((item) => ({
          ...(item.id ? { id: item.id } : {}),
          name: item.name.trim(),
          description: item.description.trim(),
          maxScore: Number(item.maxScore),
          weight: Number(item.weight),
        })),
      });
      const saved = response.data.rubric;
      setCriteria(hydrateCriteria(saved.criteria));
      setIsPublished(Boolean(saved.isPublished));
      toast.success(publishState ? 'Rubric saved and published.' : 'Rubric saved as draft.');
    } catch (err) {
      setValidationError(err.message || 'Could not save rubric.');
      toast.error(err.message || 'Failed to save rubric.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-8 sm:px-6 sm:py-12">
        <div className="h-7 w-48 animate-pulse rounded bg-muted" />
        <div className="h-24 w-full animate-pulse rounded-xl bg-muted" />
        <div className="h-44 w-full animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={AlertCircle}
          title="Could not load rubric"
          description={error}
          action={
            <Button variant="outline" onClick={loadRubric}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="animate-page-in mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="space-y-2">
        <Link
          to="/dashboard/hackathons"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Hackathons
        </Link>

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Rubric Builder</h1>
              {isLocked ? (
                <Badge variant="warning" className="gap-1">
                  <Lock className="h-3 w-3" />
                  Locked
                </Badge>
              ) : (
                <Badge variant={isPublished ? 'success' : 'secondary'}>
                  {isPublished ? 'Published' : 'Draft'}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              Define weighted judging criteria. Weights must sum to exactly 100%.
            </p>
          </div>

          {!isLocked && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setCriteria(hydrateCriteria(defaults));
                setValidationError('');
                toast.info('Default criteria loaded. Click Save to apply.');
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset defaults
            </Button>
          )}
        </div>
      </div>

      {isLocked && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-300"
        >
          <Lock className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            This rubric is locked because {submittedScoreCount} judge score
            {submittedScoreCount === 1 ? ' has' : 's have'} already been submitted.
          </p>
        </div>
      )}

      <div className="sticky top-16 z-20 flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Total weight:</span>
            <span
              className={cn(
                'font-bold tabular-nums',
                weightValid
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-destructive'
              )}
            >
              {totalWeight}% / 100%
            </span>
            {weightValid ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            ) : (
              <span className="text-xs text-muted-foreground">
                ({weightDiff > 0 ? `${weightDiff}% remaining` : `${Math.abs(weightDiff)}% over`})
              </span>
            )}
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary sm:w-56">
            <div
              className={cn(
                'h-full rounded-full transition-[width] duration-200',
                weightValid ? 'bg-emerald-500' : totalWeight > 100 ? 'bg-destructive' : 'bg-primary'
              )}
              style={{ width: `${Math.min(100, Math.max(0, totalWeight))}%` }}
            />
          </div>
        </div>

        {!isLocked && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={saving || !weightValid}
              onClick={() => handleSave(false)}
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save draft
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={saving || !weightValid}
              onClick={() => handleSave(true)}
            >
              Save & publish
            </Button>
          </div>
        )}
      </div>

      {validationError && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/35 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {validationError}
        </div>
      )}

      <div className="space-y-3">
        {criteria.map((item, index) => (
          <Card
            key={item.key}
            draggable={!isLocked}
            onDragStart={() => setDragIndex(index)}
            onDragOver={(e) => {
              if (!isLocked) e.preventDefault();
            }}
            onDrop={() => {
              if (dragIndex !== null && dragIndex !== index) {
                moveCriterion(dragIndex, index);
              }
              setDragIndex(null);
            }}
            onDragEnd={() => setDragIndex(null)}
            className={cn('transition-opacity', dragIndex === index && 'opacity-50')}
          >
            <CardHeader className="flex flex-row items-center justify-between gap-2 p-4 pb-2">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                {!isLocked && <GripVertical className="h-4 w-4 shrink-0" aria-hidden="true" />}
                <span className="tabular-nums">Criterion {index + 1}</span>
              </div>

              {!isLocked && (
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={index === 0}
                    onClick={() => moveCriterion(index, index - 1)}
                    aria-label={`Move criterion ${index + 1} up`}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={index === criteria.length - 1}
                    onClick={() => moveCriterion(index, index + 1)}
                    aria-label={`Move criterion ${index + 1} down`}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => removeCriterion(item.key)}
                    aria-label={`Remove criterion ${index + 1}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </CardHeader>

            <CardContent className="grid grid-cols-1 gap-4 p-4 pt-2 sm:grid-cols-12">
              <div className="space-y-1.5 sm:col-span-6">
                <Label htmlFor={`crit-name-${item.key}`}>Name</Label>
                <Input
                  id={`crit-name-${item.key}`}
                  value={item.name}
                  disabled={isLocked}
                  placeholder="e.g. Technical Execution"
                  maxLength={60}
                  onChange={(e) => updateCriterion(item.key, 'name', e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-3">
                <Label htmlFor={`crit-max-${item.key}`}>Max score</Label>
                <Input
                  id={`crit-max-${item.key}`}
                  type="number"
                  min={1}
                  max={100}
                  value={item.maxScore}
                  disabled={isLocked}
                  onChange={(e) => updateCriterion(item.key, 'maxScore', e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-3">
                <Label htmlFor={`crit-weight-${item.key}`}>Weight (%)</Label>
                <Input
                  id={`crit-weight-${item.key}`}
                  type="number"
                  min={1}
                  max={100}
                  value={item.weight}
                  disabled={isLocked}
                  onChange={(e) => updateCriterion(item.key, 'weight', e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-12">
                <Label htmlFor={`crit-desc-${item.key}`}>Description (optional)</Label>
                <Textarea
                  id={`crit-desc-${item.key}`}
                  value={item.description}
                  disabled={isLocked}
                  placeholder="Explain what judges should evaluate for this criterion..."
                  maxLength={300}
                  className="min-h-[68px]"
                  onChange={(e) => updateCriterion(item.key, 'description', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {!isLocked && criteria.length < 15 && (
        <Button type="button" variant="outline" className="w-full" onClick={addCriterion}>
          <Plus className="h-4 w-4" />
          Add criterion ({criteria.length}/15)
        </Button>
      )}

      <Card>
        <CardHeader className="p-4">
          <CardTitle className="text-sm">Weighted scoring formula</CardTitle>
          <CardDescription className="text-xs">
            Each judge&apos;s score is normalized as <code className="rounded bg-muted px-1 py-0.5 text-foreground">(score / maxScore) × weight</code> across every criterion and rounded to 2 decimal places (0–100 scale).
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
