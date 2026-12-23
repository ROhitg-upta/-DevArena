import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { assignJudgeApi, listJudgesApi, removeJudgeApi } from '@/api/judging.api';
import { useToast } from '@/context/ToastContext';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ConfirmDialog } from '@/components/hackathons/ConfirmDialog';
import { EmptyState } from '@/components/hackathons/EmptyState';

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'JD';

const STATUS_BADGE = {
  invited: 'outline',
  accepted: 'secondary',
  declined: 'destructive',
  completed: 'success',
};

export function JudgeManagementPage() {
  const { hackathonId } = useParams();
  const toast = useToast();

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [state, setState] = useState({
    loading: true,
    error: '',
    judges: [],
    submissions: [],
  });

  const [email, setEmail] = useState('');
  const [scopeAll, setScopeAll] = useState(true);
  const [selectedSubs, setSelectedSubs] = useState([]);
  const [inviting, setInviting] = useState(false);
  const [inviteError, setInviteError] = useState('');

  const [removeTarget, setRemoveTarget] = useState(null);
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadJudges = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const response = await listJudgesApi(hackathonId, { search: searchQuery });
      setState({
        loading: false,
        error: '',
        judges: response.data?.judges || [],
        submissions: response.data?.submissions || [],
      });
    } catch (err) {
      setState({
        loading: false,
        error: err.message || 'Could not load judges.',
        judges: [],
        submissions: [],
      });
    }
  }, [hackathonId, searchQuery]);

  useEffect(() => {
    loadJudges();
  }, [loadJudges]);

  const toggleSubmission = (subId) => {
    setSelectedSubs((prev) =>
      prev.includes(subId) ? prev.filter((id) => id !== subId) : [...prev, subId]
    );
  };

  const handleAssign = async (event) => {
    event.preventDefault();
    const cleanedEmail = email.trim().toLowerCase();
    if (!cleanedEmail) {
      setInviteError('Enter the judge account email address.');
      return;
    }
    if (!scopeAll && selectedSubs.length === 0) {
      setInviteError('Select at least one submission, or assign all submissions.');
      return;
    }

    setInviting(true);
    setInviteError('');
    try {
      await assignJudgeApi(hackathonId, {
        email: cleanedEmail,
        ...(!scopeAll ? { submissionIds: selectedSubs } : {}),
      });
      toast.success(`Assigned ${cleanedEmail} as a judge.`);
      setEmail('');
      setScopeAll(true);
      setSelectedSubs([]);
      await loadJudges();
    } catch (err) {
      setInviteError(err.message || 'Could not assign judge.');
    } finally {
      setInviting(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!removeTarget) return;
    setRemoving(true);
    try {
      const judgeId = typeof removeTarget.judge === 'object' ? removeTarget.judge.id : removeTarget.judge;
      await removeJudgeApi(hackathonId, judgeId);
      toast.success('Judge removed from hackathon.');
      setRemoveTarget(null);
      await loadJudges();
    } catch (err) {
      setRemoveTarget(null);
      toast.error(err.message || 'Could not remove judge.');
    } finally {
      setRemoving(false);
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

        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Judge Management</h1>
          <p className="text-sm text-muted-foreground">
            Assign judge accounts and monitor evaluation progress across submitted projects.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Assign a Judge</CardTitle>
          <CardDescription>
            Enter the email address of a registered user with the judge role.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAssign} className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="judge-email">Judge email</Label>
                <Input
                  id="judge-email"
                  type="email"
                  placeholder="judge@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (inviteError) setInviteError('');
                  }}
                />
              </div>

              <Button type="submit" disabled={inviting}>
                {inviting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Assigning...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Assign judge
                  </>
                )}
              </Button>
            </div>

            {state.submissions.length > 0 && (
              <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-3">
                <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={scopeAll}
                    onChange={(e) => setScopeAll(e.target.checked)}
                    className="h-4 w-4 rounded border-input accent-primary"
                  />
                  Assign all submitted projects ({state.submissions.length})
                </label>

                {!scopeAll && (
                  <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                    {state.submissions.map((sub) => (
                      <label
                        key={sub.id}
                        className="flex items-center gap-2 rounded-md border border-border bg-background px-2.5 py-2 text-xs cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedSubs.includes(sub.id)}
                          onChange={() => toggleSubmission(sub.id)}
                          className="h-3.5 w-3.5 rounded border-input accent-primary"
                        />
                        <span className="truncate">{sub.title}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            {inviteError && (
              <p role="alert" className="text-xs text-destructive">
                {inviteError}
              </p>
            )}
          </form>
        </CardContent>
      </Card>

      <div className="relative">
        <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
        <Input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search assigned judges by name or email..."
          className="pl-9 pr-8"
          aria-label="Search assigned judges"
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

      {state.loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl border border-border bg-muted/50" />
          ))}
        </div>
      ) : state.error ? (
        <EmptyState
          icon={AlertCircle}
          title="Could not load judges"
          description={state.error}
          action={
            <Button variant="outline" onClick={loadJudges}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          }
        />
      ) : state.judges.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title={searchQuery ? 'No matching judges' : 'No judges assigned yet'}
          description="Assign judge accounts above to begin scoring submissions."
        />
      ) : (
        <div className="space-y-3">
          <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-medium text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Judge</th>
                  <th className="px-4 py-3">Scope</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.judges.map((item) => {
                  const judge = typeof item.judge === 'object' ? item.judge : null;
                  const total = item.progress?.totalAssigned || 0;
                  const scored = item.progress?.scoredCount || 0;
                  const pct = total > 0 ? Math.round((scored / total) * 100) : 0;

                  return (
                    <tr key={item.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar
                            src={judge?.avatar?.url}
                            alt={judge?.name}
                            fallback={getInitials(judge?.name)}
                            className="h-9 w-9"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">
                              {judge?.name || 'Judge'}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {judge?.email || ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {item.assignAllSubmissions ? 'All submissions' : `${total} assigned`}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={STATUS_BADGE[item.status] || 'secondary'}
                          className="capitalize"
                        >
                          {item.status}
                        </Badge>
                      </td>
                      <td className="w-52 px-4 py-3.5">
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs tabular-nums text-muted-foreground">
                            <span>
                              {scored}/{total} scored
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                            <div
                              className="h-full rounded-full bg-primary transition-[width] duration-200"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          disabled={scored > 0}
                          title={scored > 0 ? 'Cannot remove judge with submitted scores' : 'Remove judge'}
                          onClick={() => setRemoveTarget(item)}
                          aria-label={`Remove ${judge?.name || 'judge'}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 gap-3 md:hidden">
            {state.judges.map((item) => {
              const judge = typeof item.judge === 'object' ? item.judge : null;
              const total = item.progress?.totalAssigned || 0;
              const scored = item.progress?.scoredCount || 0;
              const pct = total > 0 ? Math.round((scored / total) * 100) : 0;

              return (
                <Card key={item.id}>
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar
                          src={judge?.avatar?.url}
                          alt={judge?.name}
                          fallback={getInitials(judge?.name)}
                          className="h-9 w-9"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{judge?.name || 'Judge'}</p>
                          <p className="truncate text-xs text-muted-foreground">{judge?.email || ''}</p>
                        </div>
                      </div>
                      <Badge
                        variant={STATUS_BADGE[item.status] || 'secondary'}
                        className="capitalize shrink-0"
                      >
                        {item.status}
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs tabular-nums text-muted-foreground">
                        <span>
                          {scored}/{total} scored
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-primary transition-[width] duration-200"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    {scored === 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => setRemoveTarget(item)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove judge
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Remove judge?"
        description="This judge will lose access to evaluate submissions for this hackathon."
        confirmLabel="Remove judge"
        variant="destructive"
        loading={removing}
        onConfirm={handleConfirmRemove}
        onClose={() => setRemoveTarget(null)}
      />
    </div>
  );
}
