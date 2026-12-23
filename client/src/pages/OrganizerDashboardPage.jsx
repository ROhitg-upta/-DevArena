import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Ban,
  BarChart3,
  CheckCircle2,
  FolderGit2,
  ListChecks,
  Pencil,
  Plus,
  RefreshCw,
  Rocket,
  Trash2,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  cancelHackathonApi,
  deleteHackathonApi,
  listMyHackathonsApi,
  publishHackathonApi,
} from '@/api/hackathon.api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/hackathons/ConfirmDialog';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { HackathonCard } from '@/components/hackathons/HackathonCard';
import { HackathonCardSkeleton } from '@/components/hackathons/HackathonCardSkeleton';
import { Pagination } from '@/components/hackathons/Pagination';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'draft', label: 'Drafts' },
  { value: 'published', label: 'Published' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'completed', label: 'Completed' },
];

const DIALOG_COPY = {
  publish: {
    title: 'Publish hackathon?',
    description:
      'Once published, this hackathon will become publicly visible on DevArena. Ensure banner, rules, and dates are final.',
    confirmLabel: 'Publish now',
    variant: 'default',
  },
  cancel: {
    title: 'Cancel hackathon?',
    description:
      'Cancelling stops the event and marks it as cancelled for everyone. This keeps historical records intact.',
    confirmLabel: 'Cancel event',
    variant: 'destructive',
  },
  delete: {
    title: 'Delete hackathon?',
    description:
      'This permanently deletes the hackathon and its banner from Cloudinary. Hackathons with active registrations cannot be deleted.',
    confirmLabel: 'Delete permanently',
    variant: 'destructive',
  },
};

export function OrganizerDashboardPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({
    loading: true,
    hackathons: [],
    pagination: null,
    error: '',
  });
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [pendingAction, setPendingAction] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadMine = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const response = await listMyHackathonsApi({
        status: statusFilter,
        page,
        limit: 9,
      });
      setState({
        loading: false,
        hackathons: response.data?.hackathons || [],
        pagination: response.data?.pagination || null,
        error: '',
      });
    } catch (err) {
      setState({
        loading: false,
        hackathons: [],
        pagination: null,
        error: err.message || 'Failed to load your hackathons.',
      });
    }
  }, [statusFilter, page]);

  useEffect(() => {
    loadMine();
  }, [loadMine]);

  const executeAction = async () => {
    if (!pendingAction) return;
    const { type, hackathon } = pendingAction;
    setActionLoading(true);
    setFeedback({ type: '', text: '' });

    try {
      if (type === 'publish') {
        await publishHackathonApi(hackathon.id);
        setFeedback({ type: 'success', text: `"${hackathon.title}" is now published.` });
      } else if (type === 'cancel') {
        await cancelHackathonApi(hackathon.id);
        setFeedback({ type: 'success', text: `"${hackathon.title}" has been cancelled.` });
      } else if (type === 'delete') {
        await deleteHackathonApi(hackathon.id);
        setFeedback({ type: 'success', text: `"${hackathon.title}" was deleted.` });
      }
      setPendingAction(null);
      await loadMine();
    } catch (err) {
      setPendingAction(null);
      setFeedback({ type: 'error', text: err.message || 'Action failed. Please try again.' });
    } finally {
      setActionLoading(false);
    }
  };

  const countByStatus = (status) =>
    state.hackathons.filter((item) => item.status === status).length;

  const dialogConfig = pendingAction ? DIALOG_COPY[pendingAction.type] : null;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">My Hackathons</h1>
          <p className="text-sm text-muted-foreground">
            Create drafts, upload banners, and manage the full lifecycle of your events.
          </p>
        </div>

        <Button asChild>
          <Link to="/dashboard/hackathons/new">
            <Plus className="h-4 w-4" />
            Create Hackathon
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Shown', value: state.pagination?.total ?? 0 },
          { label: 'Drafts (page)', value: countByStatus('draft') },
          { label: 'Published (page)', value: countByStatus('published') },
          { label: 'Cancelled (page)', value: countByStatus('cancelled') },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="mt-1 text-2xl font-bold text-foreground">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <Button
              key={tab.value || 'all'}
              size="sm"
              variant={active ? 'default' : 'ghost'}
              onClick={() => {
                setStatusFilter(tab.value);
                setPage(1);
              }}
            >
              {tab.label}
            </Button>
          );
        })}
      </div>

      {feedback.text && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={
            feedback.type === 'error'
              ? 'flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive'
              : 'flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400'
          }
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {state.loading ? (
        <HackathonCardSkeleton count={3} />
      ) : state.error ? (
        <EmptyState
          icon={AlertCircle}
          title="Could not load your hackathons"
          description={state.error}
          action={
            <Button variant="outline" onClick={loadMine}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          }
        />
      ) : state.hackathons.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title={statusFilter ? `No ${statusFilter} hackathons` : 'No hackathons yet'}
          description="Start your first hackathon draft and publish it once your banner, dates, and rules are ready."
          action={
            <Button asChild>
              <Link to="/dashboard/hackathons/new">
                <Plus className="h-4 w-4" />
                Create Hackathon
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {state.hackathons.map((hackathon) => (
              <HackathonCard
                key={hackathon.id}
                hackathon={hackathon}
                showStatus
                footer={
                  <div className="flex flex-wrap items-center gap-2">
                    {hackathon.status !== 'cancelled' && hackathon.status !== 'completed' && (
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/dashboard/hackathons/${hackathon.slug}/edit`}>
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                      </Button>
                    )}

                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/dashboard/hackathons/${hackathon.id}/teams`}>
                        <Users className="h-3.5 w-3.5" />
                        Teams
                      </Link>
                    </Button>

                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/dashboard/hackathons/${hackathon.id}/submissions`}>
                        <FolderGit2 className="h-3.5 w-3.5" />
                        Projects
                      </Link>
                    </Button>

                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/dashboard/hackathons/${hackathon.id}/rubric`}>
                        <ListChecks className="h-3.5 w-3.5" />
                        Rubric
                      </Link>
                    </Button>

                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/dashboard/hackathons/${hackathon.id}/judges`}>
                        <UserCheck className="h-3.5 w-3.5" />
                        Judges
                      </Link>
                    </Button>

                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/dashboard/hackathons/${hackathon.id}/results`}>
                        <Trophy className="h-3.5 w-3.5" />
                        Results
                      </Link>
                    </Button>

                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/dashboard/hackathons/${hackathon.id}/analytics`}>
                        <BarChart3 className="h-3.5 w-3.5" />
                        Analytics
                      </Link>
                    </Button>

                    {hackathon.status === 'draft' && (
                      <Button
                        size="sm"
                        onClick={() => setPendingAction({ type: 'publish', hackathon })}
                      >
                        <Rocket className="h-3.5 w-3.5" />
                        Publish
                      </Button>
                    )}

                    {(hackathon.status === 'draft' || hackathon.status === 'published') && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-amber-600 hover:bg-amber-500/10 hover:text-amber-600 dark:text-amber-400"
                        onClick={() => setPendingAction({ type: 'cancel', hackathon })}
                      >
                        <Ban className="h-3.5 w-3.5" />
                        Cancel
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-auto text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => setPendingAction({ type: 'delete', hackathon })}
                      aria-label={`Delete ${hackathon.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                }
              />
            ))}
          </div>

          <Pagination pagination={state.pagination} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={dialogConfig?.title}
        description={
          pendingAction
            ? `${pendingAction.hackathon.title}: ${dialogConfig?.description}`
            : ''
        }
        confirmLabel={dialogConfig?.confirmLabel}
        variant={dialogConfig?.variant}
        loading={actionLoading}
        onConfirm={executeAction}
        onClose={() => setPendingAction(null)}
      />
    </div>
  );
}
