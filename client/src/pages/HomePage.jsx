import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Award,
  Bell,
  FolderGit2,
  RefreshCw,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { fetchHealthStatus } from '@/api/health.api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const PLATFORM_MODULES = [
  {
    icon: ShieldCheck,
    title: 'Auth & Role Access',
    description: 'JWT access/refresh rotation, HTTP-only cookies, and RBAC for participants, organizers, judges, and admins.',
    status: 'Module 2',
  },
  {
    icon: Trophy,
    title: 'Hackathon Hub',
    description: 'Create, publish, filter, and manage hackathons with tracks, rules, prizes, and timeline states.',
    status: 'Module 3',
  },
  {
    icon: Users,
    title: 'Teams & Registration',
    description: 'Solo or team registration with unique invite codes, roster management, and atomic size enforcement.',
    status: 'Module 4',
  },
  {
    icon: FolderGit2,
    title: 'Project Submissions',
    description: 'Draft and finalize project submissions with repo links, demos, and Cloudinary-backed media uploads.',
    status: 'Module 5',
  },
  {
    icon: Award,
    title: 'Judging & Leaderboard',
    description: 'Weighted scoring rubrics, judge assignments, structured feedback, and aggregated live rankings.',
    status: 'Module 6',
  },
  {
    icon: Bell,
    title: 'Real-Time Arena',
    description: 'Socket.io announcements, team chat rooms, deadline alerts, and persistent notifications.',
    status: 'Module 7',
  },
];

export function HomePage() {
  const [healthState, setHealthState] = useState({
    loading: true,
    data: null,
    error: null,
  });

  const checkApiHealth = useCallback(async () => {
    setHealthState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const response = await fetchHealthStatus({ verbose: true });
      setHealthState({ loading: false, data: response?.data ?? null, error: null });
    } catch (err) {
      setHealthState({
        loading: false,
        data: null,
        error: err.message || 'Unable to reach API server',
      });
    }
  }, []);

  useEffect(() => {
    checkApiHealth();
  }, [checkApiHealth]);

  const dbConnected = healthState.data?.database === 'connected';

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-10 sm:px-6 sm:py-16 lg:gap-16 lg:px-8">
      <section id="overview" className="flex flex-col items-start gap-5 pt-2 sm:gap-6">
        <Badge variant="outline" className="border-primary/40 text-primary">
          Module 1 · Foundation Ready
        </Badge>
        <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          Run high-signal hackathons from kickoff to{' '}
          <span className="text-primary">final leaderboard</span>.
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          DevArena is a production-grade MERN platform for organizing hackathons, forming teams,
          collecting Cloudinary-powered project submissions, scoring with custom rubrics, and
          broadcasting live updates via Socket.io.
        </p>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button size="lg" asChild>
            <Link to="/hackathons">Explore Hackathons</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <a href="#status">Check System Status</a>
          </Button>
        </div>
      </section>

      <section id="status" className="scroll-mt-20">
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Activity className="h-5 w-5 text-primary" />
                Live API Health Check
              </CardTitle>
              <CardDescription>
                Verified through the Axios interceptor layer against{' '}
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
                  GET /api/v1/health
                </code>
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {healthState.loading ? (
                <Badge variant="secondary">Checking...</Badge>
              ) : healthState.data ? (
                <Badge variant="success">API Online</Badge>
              ) : (
                <Badge variant="warning">API Offline</Badge>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={checkApiHealth}
                disabled={healthState.loading}
              >
                <RefreshCw className={healthState.loading ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} />
                Retry
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            {healthState.data ? (
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-border bg-muted/40 p-3.5">
                  <dt className="text-xs font-medium text-muted-foreground">Environment</dt>
                  <dd className="mt-1 text-sm font-semibold capitalize">
                    {healthState.data.environment}
                  </dd>
                </div>
                <div className="rounded-lg border border-border bg-muted/40 p-3.5">
                  <dt className="text-xs font-medium text-muted-foreground">MongoDB</dt>
                  <dd className="mt-1 text-sm font-semibold capitalize">
                    <span className={dbConnected ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                      {healthState.data.database}
                    </span>
                  </dd>
                </div>
                <div className="rounded-lg border border-border bg-muted/40 p-3.5">
                  <dt className="text-xs font-medium text-muted-foreground">Cloudinary</dt>
                  <dd className="mt-1 text-sm font-semibold">
                    {healthState.data.cloudinaryConfigured ? 'Configured' : 'Pending env keys'}
                  </dd>
                </div>
                <div className="rounded-lg border border-border bg-muted/40 p-3.5">
                  <dt className="text-xs font-medium text-muted-foreground">Uptime</dt>
                  <dd className="mt-1 text-sm font-semibold">
                    {healthState.data.uptimeSeconds}s
                  </dd>
                </div>
              </dl>
            ) : (
              <div className="rounded-lg border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
                {healthState.loading
                  ? 'Connecting to DevArena API...'
                  : `${healthState.error}. Start the backend server with \`npm run dev:server\` to inspect live status.`}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <section id="modules" className="scroll-mt-20 space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Platform Architecture</h2>
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
            Delivered incrementally with strict layered architecture, Zod request validation,
            uniform API envelopes, and mobile-first responsive UI.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PLATFORM_MODULES.map(({ icon: Icon, title, description, status }) => (
            <Card key={title} className="transition-colors hover:border-primary/40">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  <Badge variant="secondary">{status}</Badge>
                </div>
                <CardTitle className="pt-2">{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
