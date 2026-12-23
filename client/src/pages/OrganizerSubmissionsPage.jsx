import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  ExternalLink,
  FolderGit2,
  Loader2,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import {
  disqualifySubmissionApi,
  listHackathonSubmissionsApi,
} from '@/api/submission.api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ResponsiveModal } from '@/components/ui/responsive-modal';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { Pagination } from '@/components/hackathons/Pagination';

export function OrganizerSubmissionsPage() {
  const { hackathonId } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin = user?.role === 'admin';

  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState({ search: '', status: '', page: 1, limit: 12 });
  const [state, setState] = useState({
    loading: true,
    error: '',
    hackathon: null,
    submissions: [],
    pagination: null,
  });

  const [disqualifyTarget, setDisqualifyTarget] = useState(null);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [disqualifying, setDisqualifying] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) =>
        prev.search === searchInput.trim()
          ? prev
          : { ...prev, search: searchInput.trim(), page: 1 }
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadSubmissions = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const response = await listHackathonSubmissionsApi(hackathonId, filters);
      setState({
        loading: false,
        error: '',
        hackathon: response.data?.hackathon || null,
        submissions: response.data?.submissions || [],
        pagination: response.data?.pagination || null,
      });
    } catch (err) {
      setState({
        loading: false,
        error: err.message || 'Could not load submissions.',
        hackathon: null,
        submissions: [],
        pagination: null,
      });
    }
  }, [hackathonId, filters]);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  const handleDisqualify = async (event) => {
    event.preventDefault();
    if (!disqualifyTarget) return;
    if (reason.trim().length < 10) {
      setReasonError('Provide a clear reason (at least 10 characters).');
      return;
    }

    setDisqualifying(true);
    setReasonError('');
    try {
      await disqualifySubmissionApi(disqualifyTarget.id, reason.trim());
      toast.success(`"${disqualifyTarget.title}" was disqualified.`);
      setDisqualifyTarget(null);
      setReason('');
      await loadSubmissions();
    } catch (err) {
      setReasonError(err.message || 'Could not disqualify submission.');
    } finally {
      setDisqualifying(false);
    }
  };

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

        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {state.hackathon?.title || 'Hackathon'} — Submissions
          </h1>
          <p className="text-sm text-muted-foreground">
            {isAdmin
              ? 'Review project submissions and disqualify policy violations.'
              : 'Read-only overview of all draft and submitted team projects.'}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by project title, tagline, or tech..."
            className="pl-9 pr-8"
            aria-label="Search submissions"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Clear search"
              className="absolute inset-y-0 right-0 flex w-8 items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <select
          aria-label="Filter submissions by status"
          className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-44"
          value={filters.status}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, status: e.target.value, page: 1 }))
          }
        >
          <option value="">All statuses</option>
          <option value="submitted">Submitted</option>
          <option value="draft">Draft</option>
          <option value="disqualified">Disqualified</option>
        </select>
      </div>

      {state.loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-xl border border-border bg-muted/50"
            />
          ))}
        </div>
      ) : state.error ? (
        <EmptyState
          icon={AlertCircle}
          title="Could not load submissions"
          description={state.error}
          action={
            <Button variant="outline" onClick={loadSubmissions}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          }
        />
      ) : state.submissions.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          title="No submissions yet"
          description="Projects created by teams for this hackathon will appear here."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {state.submissions.map((sub) => (
              <Card key={sub.id} className="flex flex-col overflow-hidden">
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
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-muted-foreground">
                      Team {typeof sub.team === 'object' ? sub.team.name : '—'}
                    </span>
                    <Badge
                      variant={
                        sub.status === 'submitted'
                          ? 'success'
                          : sub.status === 'disqualified'
                            ? 'destructive'
                            : 'secondary'
                      }
                      className="capitalize"
                    >
                      {sub.status}
                    </Badge>
                  </div>
                  <CardTitle className="line-clamp-1 text-base">{sub.title}</CardTitle>
                  <CardDescription className="line-clamp-2 text-xs">
                    {sub.tagline || 'No tagline added yet.'}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex flex-wrap items-center gap-2 border-t border-border p-4 pt-3">
                  <Button size="sm" variant="outline" asChild>
                    <Link to={`/projects/${sub.id}`}>
                      <ExternalLink className="h-3.5 w-3.5" />
                      View
                    </Link>
                  </Button>

                  {isAdmin && sub.status !== 'disqualified' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="ml-auto text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => {
                        setDisqualifyTarget(sub);
                        setReason('');
                        setReasonError('');
                      }}
                    >
                      <Ban className="h-3.5 w-3.5" />
                      Disqualify
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <Pagination
            pagination={state.pagination}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
          />
        </>
      )}

      <ResponsiveModal
        open={Boolean(disqualifyTarget)}
        onClose={() => setDisqualifyTarget(null)}
        closeDisabled={disqualifying}
        title="Disqualify submission"
        description={
          disqualifyTarget
            ? `Provide a clear reason for disqualifying "${disqualifyTarget.title}". This reason will be visible to the team.`
            : ''
        }
      >
        <form onSubmit={handleDisqualify} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="disqualify-reason">Reason</Label>
            <Textarea
              id="disqualify-reason"
              placeholder="Explain the policy or eligibility violation..."
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (reasonError) setReasonError('');
              }}
              maxLength={500}
            />
            {reasonError && (
              <p role="alert" className="text-xs text-destructive">
                {reasonError}
              </p>
            )}
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={disqualifying}
              onClick={() => setDisqualifyTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={disqualifying}>
              {disqualifying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Disqualifying...
                </>
              ) : (
                'Disqualify'
              )}
            </Button>
          </div>
        </form>
      </ResponsiveModal>
    </div>
  );
}
