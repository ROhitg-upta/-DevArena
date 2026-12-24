import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Lock, Radio, RefreshCw, Trophy } from 'lucide-react';
import { getLeaderboardApi } from '@/api/judging.api';
import { useSocket } from '@/context/SocketContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { LeaderboardView } from '@/components/judging/LeaderboardView';

export function LeaderboardPage() {
  const { hackathonId } = useParams();
  const { isConnected } = useSocket();
  const [state, setState] = useState({
    loading: true,
    error: '',
    status: 0,
    data: null,
  });

  const loadLeaderboard = useCallback(async () => {
    setState({ loading: true, error: '', status: 0, data: null });
    try {
      const response = await getLeaderboardApi(hackathonId);
      setState({ loading: false, error: '', status: 200, data: response.data });
    } catch (err) {
      setState({
        loading: false,
        error: err.message || 'Could not load leaderboard.',
        status: err.status || 0,
        data: null,
      });
    }
  }, [hackathonId]);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  if (state.loading) {
    return (
      <div className="mx-auto max-w-[1280px] space-y-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <Skeleton className="h-48 rounded-[24px]" />
          <Skeleton className="h-56 rounded-[28px]" />
          <Skeleton className="h-48 rounded-[24px]" />
        </div>
        <Skeleton className="h-72 rounded-[20px]" />
      </div>
    );
  }

  if (state.status === 403) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon={Lock}
          title="Results not published yet"
          description="Judging is still underway. Rankings will appear here once the organizer publishes final results."
          action={
            <Button variant="primary" asChild>
              <Link to="/hackathons">Browse Hackathons</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (state.error || !state.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon={AlertCircle}
          title="Leaderboard unavailable"
          description={state.error || 'Could not load rankings.'}
          action={
            <Button variant="secondary" onClick={loadLeaderboard}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  const { hackathon, leaderboard, resultsPublished } = state.data;

  return (
    <div className="mx-auto max-w-[1280px] space-y-10 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="space-y-4">
        <Link
          to={hackathon?.slug ? `/hackathons/${hackathon.slug}` : '/hackathons'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          {hackathon?.title || 'Hackathons'}
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <p className="font-overline text-primary">RANKINGS</p>
            <h1 className="font-display text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-foreground">
              Leaderboard
            </h1>
            <p className="text-base text-muted-foreground">
              {hackathon?.title} — ranked by average weighted rubric score.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isConnected && (
              <Badge variant="success" className="gap-1.5">
                <Radio className="h-3 w-3 animate-pulse motion-reduce:animate-none" />
                Live updates
              </Badge>
            )}
            <Badge variant={resultsPublished ? 'ember' : 'warning'}>
              {resultsPublished ? 'Official results' : 'Organizer preview'}
            </Badge>
          </div>
        </div>
      </header>

      {leaderboard.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No ranked submissions yet"
          description="Submitted projects will appear here once scored by the judging panel."
        />
      ) : (
        <LeaderboardView entries={leaderboard} />
      )}
    </div>
  );
}
