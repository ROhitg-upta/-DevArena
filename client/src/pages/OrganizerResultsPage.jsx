import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Download,
  ExternalLink,
  FolderGit2,
  ListChecks,
  Loader2,
  RefreshCw,
  Rocket,
  Trophy,
  UserCheck,
} from 'lucide-react';
import {
  exportLeaderboardCsvApi,
  getLeaderboardApi,
  publishResultsApi,
} from '@/api/judging.api';
import { useToast } from '@/context/ToastContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/hackathons/ConfirmDialog';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { LeaderboardView } from '@/components/judging/LeaderboardView';

export function OrganizerResultsPage() {
  const { hackathonId } = useParams();
  const toast = useToast();

  const [state, setState] = useState({ loading: true, error: '', data: null });
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [exporting, setExporting] = useState(false);

  const loadResults = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const response = await getLeaderboardApi(hackathonId);
      setState({ loading: false, error: '', data: response.data });
    } catch (err) {
      setState({
        loading: false,
        error: err.message || 'Could not load results.',
        data: null,
      });
    }
  }, [hackathonId]);

  useEffect(() => {
    loadResults();
  }, [loadResults]);

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const response = await publishResultsApi(hackathonId);
      setState({ loading: false, error: '', data: response.data });
      setPublishOpen(false);
      toast.success('Final results published! The leaderboard is now public.');
    } catch (err) {
      setPublishOpen(false);
      toast.error(err.message || 'Could not publish results.');
    } finally {
      setPublishing(false);
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const { blob, filename } = await exportLeaderboardCsvApi(hackathonId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('Leaderboard exported as CSV.');
    } catch (err) {
      toast.error(err.message || 'CSV export failed.');
    } finally {
      setExporting(false);
    }
  };

  if (state.loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (state.error || !state.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={AlertCircle}
          title="Could not load results"
          description={state.error || 'Results unavailable.'}
          action={
            <Button variant="outline" onClick={loadResults}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  const { hackathon, resultsPublished, summary, leaderboard } = state.data;

  return (
    <div className="animate-page-in mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="space-y-2">
        <Link
          to="/dashboard/hackathons"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Hackathons
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {hackathon?.title || 'Hackathon'} — Results
              </h1>
              <Badge variant={resultsPublished ? 'success' : 'secondary'}>
                {resultsPublished ? 'Published' : 'Hidden from public'}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Preview standings, export rankings as CSV, and publish official results.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" disabled={exporting} onClick={handleExportCsv}>
              {exporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Export CSV
            </Button>

            {resultsPublished ? (
              <Button size="sm" variant="outline" asChild>
                <Link to={`/hackathons/${hackathonId}/leaderboard`}>
                  <ExternalLink className="h-3.5 w-3.5" />
                  Public leaderboard
                </Link>
              </Button>
            ) : (
              <Button size="sm" onClick={() => setPublishOpen(true)}>
                <Rocket className="h-3.5 w-3.5" />
                Publish results
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link to={`/dashboard/hackathons/${hackathonId}/rubric`}>
            <ListChecks className="h-3.5 w-3.5" />
            Rubric Builder
          </Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link to={`/dashboard/hackathons/${hackathonId}/judges`}>
            <UserCheck className="h-3.5 w-3.5" />
            Manage Judges
          </Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link to={`/dashboard/hackathons/${hackathonId}/submissions`}>
            <FolderGit2 className="h-3.5 w-3.5" />
            Submissions
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Submitted projects', value: summary?.totalSubmissions ?? 0 },
          { label: 'Scored projects', value: summary?.scoredSubmissions ?? 0 },
          { label: 'Judge evaluations', value: summary?.totalSubmittedScores ?? 0 },
          {
            label: 'Top score',
            value: Number(summary?.topScore ?? 0).toFixed(2),
          },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="mt-1 text-2xl font-bold text-foreground tabular-nums">
                {stat.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {leaderboard.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No submissions to rank yet"
          description="Assign judges and collect submitted evaluations to populate rankings."
        />
      ) : (
        <LeaderboardView entries={leaderboard} />
      )}

      <ConfirmDialog
        open={publishOpen}
        title="Publish official results?"
        description="This will make the leaderboard publicly visible to participants and visitors. Make sure all judges have finalized their evaluations."
        confirmLabel="Publish results"
        loading={publishing}
        onConfirm={handlePublish}
        onClose={() => setPublishOpen(false)}
      />
    </div>
  );
}
