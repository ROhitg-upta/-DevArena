import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  FolderGit2,
  RefreshCw,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getHackathonAnalyticsApi } from '@/api/analytics.api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { ProgressRing } from '@/components/analytics/ProgressRing';

const RANGE_OPTIONS = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
  { value: 'all', label: 'All time' },
];

const tooltipStyle = {
  backgroundColor: 'var(--card)',
  borderColor: 'var(--border)',
  borderRadius: '0.5rem',
  color: 'var(--foreground)',
  fontSize: '12px',
};

export function OrganizerAnalyticsPage() {
  const { hackathonId } = useParams();
  const [range, setRange] = useState('30d');
  const [state, setState] = useState({ loading: true, error: '', data: null });

  const loadAnalytics = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const response = await getHackathonAnalyticsApi(hackathonId, { range });
      setState({ loading: false, error: '', data: response.data || null });
    } catch (err) {
      setState({
        loading: false,
        error: err.message || 'Could not load analytics.',
        data: null,
      });
    }
  }, [hackathonId, range]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const data = state.data;
  const summary = data?.summary;
  const hasAnyScores = (data?.scoreDistribution || []).some((b) => b.count > 0);
  const hasAnyData =
    summary &&
    (summary.totalRegistrations > 0 ||
      summary.teamsFormed > 0 ||
      summary.totalSubmissions > 0);

  return (
    <div className="animate-page-in mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <Link
            to="/dashboard/hackathons"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl">
            <BarChart3 className="h-6 w-6 text-primary" />
            Analytics
          </h1>
          <p className="text-sm text-muted-foreground">
            {data?.hackathon?.title || 'Event performance, submissions, and judging insights.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Date range">
          {RANGE_OPTIONS.map((opt) => (
            <Button
              key={opt.value}
              type="button"
              size="sm"
              variant={range === opt.value ? 'default' : 'outline'}
              onClick={() => setRange(opt.value)}
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </div>

      {state.loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-xl border border-border bg-muted/50" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="h-72 animate-pulse rounded-xl border border-border bg-muted/50" />
            <div className="h-72 animate-pulse rounded-xl border border-border bg-muted/50" />
          </div>
        </div>
      ) : state.error ? (
        <EmptyState
          icon={AlertCircle}
          title="Analytics unavailable"
          description={state.error}
          action={
            <Button variant="outline" onClick={loadAnalytics}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          }
        />
      ) : !hasAnyData ? (
        <EmptyState
          icon={BarChart3}
          title="No event data yet"
          description="Charts will populate automatically once participants register, form teams, and submit projects."
          action={
            data?.hackathon?.slug ? (
              <Button variant="outline" asChild>
                <Link to={`/hackathons/${data.hackathon.slug}`}>View Hackathon Page</Link>
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              {
                label: 'Registrations',
                value: summary.totalRegistrations,
                icon: Users,
                sub: 'Active participants',
              },
              {
                label: 'Teams Formed',
                value: summary.teamsFormed,
                icon: Users,
                sub: `${summary.submissionRate}% submitted`,
              },
              {
                label: 'Projects Submitted',
                value: summary.submittedProjects,
                icon: FolderGit2,
                sub: `${summary.totalSubmissions} total incl. drafts`,
              },
              {
                label: 'Average Score',
                value: summary.completedScores > 0 ? summary.averageScore.toFixed(1) : '—',
                icon: Trophy,
                sub: `${summary.completedScores}/${summary.totalExpectedScores} evaluations`,
              },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <Card key={kpi.label}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">{kpi.label}</span>
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
                      {kpi.value}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{kpi.sub}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Registrations Over Time</CardTitle>
                <CardDescription>Cumulative participant signups across the selected window.</CardDescription>
              </CardHeader>
              <CardContent>
                {data.registrationsOverTime.length === 0 ? (
                  <p className="py-16 text-center text-sm text-muted-foreground">
                    No registrations in this date range.
                  </p>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.registrationsOverTime} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis
                          dataKey="date"
                          tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                          tickFormatter={(v) => v.slice(5)}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Line
                          type="monotone"
                          dataKey="cumulative"
                          name="Total registered"
                          stroke="var(--primary)"
                          strokeWidth={2}
                          dot={{ r: 3 }}
                          activeDot={{ r: 5 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Completion Progress</CardTitle>
                <CardDescription>Live conversion from teams to scored projects.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-row flex-wrap items-center justify-around gap-6 py-4 lg:flex-col">
                <ProgressRing
                  value={summary.submissionRate}
                  label="Submission Rate"
                  sublabel={`${summary.submittedProjects} of ${summary.teamsFormed} teams`}
                />
                <ProgressRing
                  value={summary.judgeCompletionRate}
                  label="Judge Completion"
                  sublabel={`${summary.completedScores} of ${summary.totalExpectedScores} scores`}
                />
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Score Distribution</CardTitle>
                <CardDescription>Submitted weighted totals grouped in 20-point bands.</CardDescription>
              </CardHeader>
              <CardContent>
                {!hasAnyScores ? (
                  <p className="py-16 text-center text-sm text-muted-foreground">
                    No submitted judge scores yet.
                  </p>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.scoreDistribution} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis
                          dataKey="bucket"
                          tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Bar
                          dataKey="count"
                          name="Scores"
                          fill="var(--primary)"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Top Tech Stacks</CardTitle>
                <CardDescription>Most popular technologies across submitted projects.</CardDescription>
              </CardHeader>
              <CardContent>
                {data.topTechStacks.length === 0 ? (
                  <p className="py-16 text-center text-sm text-muted-foreground">
                    No tech stack data submitted yet.
                  </p>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={data.topTechStacks.slice(0, 8)}
                        layout="vertical"
                        margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                        <XAxis
                          type="number"
                          allowDecimals={false}
                          tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={84}
                          tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Bar
                          dataKey="count"
                          name="Projects"
                          fill="var(--primary)"
                          radius={[0, 6, 6, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <UserCheck className="h-4 w-4 text-primary" />
                Judge Progress
              </CardTitle>
              <CardDescription>Evaluation completion per assigned judge.</CardDescription>
            </CardHeader>
            <CardContent>
              {data.judgeProgress.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No judges assigned yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {data.judgeProgress.map((judge) => (
                    <li key={judge.judgeId} className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="font-medium text-foreground">{judge.name}</span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {judge.scoredCount}/{judge.targetCount} ({judge.completionPercent}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-[width] duration-300"
                          style={{ width: `${judge.completionPercent}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
