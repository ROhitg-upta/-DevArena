import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Lock, RefreshCw, Trophy } from 'lucide-react';
import { getLeaderboardApi } from '@/api/judging.api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { LeaderboardView } from '@/components/judging/LeaderboardView';

export function LeaderboardPage() {
  const { hackathonId } = useParams();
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
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <div className="h-8 w-64 animate-pulse rounded bg-muted" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="h-36 animate-pulse rounded-xl bg-muted" />
          <div className="h-44 animate-pulse rounded-xl bg-muted" />
          <div className="h-36 animate-pulse rounded-xl bg-muted" />
        </div>
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (state.status === 403) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={Lock}
          title="Results not published yet"
          description="Judging is still underway. Rankings will appear here once the organizer publishes final results."
          action={
            <Button asChild>
              <Link to="/hackathons">Browse Hackathons</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (state.error || !state.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={AlertCircle}
          title="Leaderboard unavailable"
          description={state.error || 'Could not load rankings.'}
          action={
            <Button variant="outline" onClick={loadLeaderboard}>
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
    <div className="animate-page-in mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="space-y-2">
        <Link
          to={hackathon?.slug ? `/hackathons/${hackathon.slug}` : '/hackathons'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {hackathon?.title || 'Hackathons'}
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-4xl">
              <Trophy className="h-7 w-7 text-primary" />
              Leaderboard
            </h1>
            <p className="text-sm text-muted-foreground">
              {hackathon?.title} — ranked by average weighted rubric score.
            </p>
          </div>
          <Badge variant={resultsPublished ? 'success' : 'warning'}>
            {resultsPublished ? 'Official results' : 'Organizer preview'}
          </Badge>
        </div>
      </div>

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
