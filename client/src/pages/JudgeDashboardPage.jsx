import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FolderGit2,
  PencilLine,
  RefreshCw,
} from 'lucide-react';
import { getJudgeAssignmentsApi } from '@/api/judging.api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/hackathons/EmptyState';

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'draft', label: 'In progress' },
  { value: 'submitted', label: 'Completed' },
];

const JUDGING_BADGE = {
  pending: { label: 'Pending', variant: 'outline' },
  draft: { label: 'In progress', variant: 'warning' },
  submitted: { label: 'Completed', variant: 'success' },
};

export function JudgeDashboardPage() {
  const [filter, setFilter] = useState('all');
  const [state, setState] = useState({
    loading: true,
    error: '',
    assignments: [],
  });

  const loadAssignments = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const response = await getJudgeAssignmentsApi();
      setState({
        loading: false,
        error: '',
        assignments: response.data?.assignments || [],
      });
    } catch (err) {
      setState({
        loading: false,
        error: err.message || 'Could not load judging assignments.',
        assignments: [],
      });
    }
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const totals = state.assignments.reduce(
    (acc, item) => ({
      pending: acc.pending + (item.summary?.pending || 0),
      inProgress: acc.inProgress + (item.summary?.inProgress || 0),
      completed: acc.completed + (item.summary?.completed || 0),
    }),
    { pending: 0, inProgress: 0, completed: 0 }
  );

  return (
    <div className="animate-page-in mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Judge Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Review assigned projects and submit rubric-weighted evaluations.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: 'Pending review', value: totals.pending, icon: Clock, tone: 'text-foreground' },
          { label: 'In progress', value: totals.inProgress, icon: PencilLine, tone: 'text-amber-600 dark:text-amber-400' },
          { label: 'Completed', value: totals.completed, icon: CheckCircle2, tone: 'text-emerald-600 dark:text-emerald-400' },
        ].map(({ label, value, icon: Icon, tone }) => (
          <Card key={label}>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-medium text-muted-foreground">{label}</p>
                <p className={`mt-1 text-3xl font-bold tabular-nums ${tone}`}>{value}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        {STATUS_TABS.map((tab) => (
          <Button
            key={tab.value}
            size="sm"
            variant={filter === tab.value ? 'default' : 'ghost'}
            onClick={() => setFilter(tab.value)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {state.loading ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-xl border border-border bg-muted/50" />
          ))}
        </div>
      ) : state.error ? (
        <EmptyState
          icon={AlertCircle}
          title="Could not load assignments"
          description={state.error}
          action={
            <Button variant="outline" onClick={loadAssignments}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          }
        />
      ) : state.assignments.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No judging assignments yet"
          description="When an organizer assigns you to evaluate a hackathon, its projects will appear here."
        />
      ) : (
        <div className="space-y-8">
          {state.assignments.map((assignment) => {
            const total = assignment.summary?.total || 0;
            const completed = assignment.summary?.completed || 0;
            const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

            const visibleSubs = (assignment.submissions || []).filter((sub) => {
              if (filter === 'all') return true;
              return sub.judgingStatus === filter;
            });

            return (
              <section key={assignment.id} className="space-y-4">
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold tracking-tight">
                        {assignment.hackathon.title}
                      </h2>
                      <Badge variant="secondary" className="capitalize">
                        {assignment.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {assignment.hackathon.theme} · {completed} of {total} scored
                    </p>
                  </div>

                  <div className="w-full space-y-1 sm:w-52">
                    <div className="flex justify-between text-xs tabular-nums text-muted-foreground">
                      <span>Completion</span>
                      <span className="font-semibold text-foreground">{pct}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary transition-[width] duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {visibleSubs.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                    No submissions match the selected status filter.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {visibleSubs.map((sub) => {
                      const badge = JUDGING_BADGE[sub.judgingStatus] || JUDGING_BADGE.pending;
                      return (
                        <Card key={sub.id} className="flex h-full flex-col overflow-hidden">
                          <div className="aspect-[16/9] w-full bg-muted">
                            {sub.thumbnail?.url ? (
                              <img
                                src={sub.thumbnail.url}
                                alt={sub.title}
                                className="h-full w-full object-cover"
                                loading="lazy"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
                                <FolderGit2 className="h-9 w-9" />
                              </div>
                            )}
                          </div>

                          <CardHeader className="flex-1 space-y-2 p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="truncate text-xs text-muted-foreground">
                                Team {typeof sub.team === 'object' ? sub.team.name : '—'}
                              </span>
                              {sub.conflictOfInterest ? (
                                <Badge variant="destructive" className="gap-1">
                                  <Ban className="h-3 w-3" />
                                  Conflict
                                </Badge>
                              ) : (
                                <Badge variant={badge.variant}>{badge.label}</Badge>
                              )}
                            </div>
                            <CardTitle className="line-clamp-1 text-base">{sub.title}</CardTitle>
                            <CardDescription className="line-clamp-2 text-xs">
                              {sub.tagline || 'No tagline provided.'}
                            </CardDescription>
                          </CardHeader>

                          <CardContent className="flex items-center justify-between gap-2 border-t border-border p-4 pt-3">
                            <div className="text-xs text-muted-foreground tabular-nums">
                              {sub.score ? (
                                <span>
                                  Score:{' '}
                                  <strong className="text-foreground">
                                    {Number(sub.score.weightedTotal).toFixed(2)}
                                  </strong>
                                  /100
                                </span>
                              ) : (
                                <span>Not scored</span>
                              )}
                            </div>

                            {sub.conflictOfInterest ? (
                              <span
                                title="Conflict of interest: you are a member of this team"
                                className="text-xs font-medium text-destructive"
                              >
                                Restricted
                              </span>
                            ) : (
                              <Button
                                size="sm"
                                variant={sub.judgingStatus === 'submitted' ? 'outline' : 'default'}
                                asChild
                              >
                                <Link to={`/judge/submissions/${sub.id}`}>
                                  {sub.judgingStatus === 'submitted'
                                    ? 'Review score'
                                    : sub.judgingStatus === 'draft'
                                      ? 'Continue scoring'
                                      : 'Score project'}
                                </Link>
                              </Button>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
