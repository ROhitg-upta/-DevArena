import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  Ban,
  BarChart3,
  ExternalLink,
  FolderGit2,
  Loader2,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  Trophy,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react';
import {
  getAdminStatsApi,
  listAdminHackathonsApi,
  listAdminUsersApi,
  listAuditLogsApi,
  updateUserRoleApi,
  updateUserStatusApi,
} from '@/api/admin.api';
import api from '@/lib/axios';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ResponsiveModal } from '@/components/ui/responsive-modal';
import { Textarea } from '@/components/ui/textarea';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { Pagination } from '@/components/hackathons/Pagination';
import { StatusBadge } from '@/components/hackathons/StatusBadge';

const TABS = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'hackathons', label: 'Hackathons', icon: Trophy },
  { id: 'audit', label: 'Audit Logs', icon: Shield },
];

const ROLE_OPTIONS = ['participant', 'organizer', 'judge', 'admin'];
const ACTION_OPTIONS = [
  'user.role_changed',
  'user.deactivated',
  'user.activated',
  'submission.disqualified',
  'hackathon.deleted',
  'hackathon.cancelled',
  'hackathon.published',
  'results.published',
  'score.reopened',
];

const ROLE_VARIANT = {
  admin: 'default',
  organizer: 'secondary',
  judge: 'outline',
  participant: 'outline',
};

const formatDateTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'U';

export function AdminDashboardPage() {
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('overview');

  // Overview state
  const [overview, setOverview] = useState({
    loading: true,
    error: '',
    stats: null,
    recentActivity: [],
  });

  // Users state
  const [userFilters, setUserFilters] = useState({ search: '', role: '', isActive: '', page: 1 });
  const [usersState, setUsersState] = useState({
    loading: false,
    error: '',
    users: [],
    pagination: null,
  });

  // Hackathons moderation state
  const [hackFilters, setHackFilters] = useState({ search: '', status: '', page: 1 });
  const [hacksState, setHacksState] = useState({
    loading: false,
    error: '',
    hackathons: [],
    pagination: null,
  });

  // Audit logs state
  const [auditFilters, setAuditFilters] = useState({ action: '', actor: '', page: 1 });
  const [auditState, setAuditState] = useState({
    loading: false,
    error: '',
    logs: [],
    pagination: null,
  });

  // Action modals (with required typed reason)
  const [roleModal, setRoleModal] = useState(null); // { user, role, reason, error }
  const [statusModal, setStatusModal] = useState(null); // { user, nextActive, reason, error }
  const [modModal, setModModal] = useState(null); // { type: 'cancel'|'delete', hackathon, reason, error }
  const [submitting, setSubmitting] = useState(false);

  const loadOverview = useCallback(async () => {
    setOverview((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const response = await getAdminStatsApi();
      setOverview({
        loading: false,
        error: '',
        stats: response.data?.stats || null,
        recentActivity: response.data?.recentActivity || [],
      });
    } catch (err) {
      setOverview({
        loading: false,
        error: err.message || 'Could not load admin metrics.',
        stats: null,
        recentActivity: [],
      });
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setUsersState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const response = await listAdminUsersApi({ ...userFilters, limit: 15 });
      setUsersState({
        loading: false,
        error: '',
        users: response.data?.users || [],
        pagination: response.data?.pagination || null,
      });
    } catch (err) {
      setUsersState({
        loading: false,
        error: err.message || 'Could not load users.',
        users: [],
        pagination: null,
      });
    }
  }, [userFilters]);

  const loadHackathons = useCallback(async () => {
    setHacksState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const response = await listAdminHackathonsApi({ ...hackFilters, limit: 15 });
      setHacksState({
        loading: false,
        error: '',
        hackathons: response.data?.hackathons || [],
        pagination: response.data?.pagination || null,
      });
    } catch (err) {
      setHacksState({
        loading: false,
        error: err.message || 'Could not load hackathons.',
        hackathons: [],
        pagination: null,
      });
    }
  }, [hackFilters]);

  const loadAuditLogs = useCallback(async () => {
    setAuditState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const response = await listAuditLogsApi({ ...auditFilters, limit: 20 });
      setAuditState({
        loading: false,
        error: '',
        logs: response.data?.logs || [],
        pagination: response.data?.pagination || null,
      });
    } catch (err) {
      setAuditState({
        loading: false,
        error: err.message || 'Could not load audit logs.',
        logs: [],
        pagination: null,
      });
    }
  }, [auditFilters]);

  useEffect(() => {
    if (activeTab === 'overview') loadOverview();
  }, [activeTab, loadOverview]);

  useEffect(() => {
    if (activeTab === 'users') loadUsers();
  }, [activeTab, loadUsers]);

  useEffect(() => {
    if (activeTab === 'hackathons') loadHackathons();
  }, [activeTab, loadHackathons]);

  useEffect(() => {
    if (activeTab === 'audit') loadAuditLogs();
  }, [activeTab, loadAuditLogs]);

  const handleConfirmRole = async (event) => {
    event.preventDefault();
    if (!roleModal) return;
    const reason = roleModal.reason.trim();
    if (reason.length < 3) {
      setRoleModal((prev) => ({ ...prev, error: 'Enter a reason (minimum 3 characters).' }));
      return;
    }
    setSubmitting(true);
    try {
      await updateUserRoleApi(roleModal.user.id, { role: roleModal.role, reason });
      toast.success(`Updated ${roleModal.user.name} to ${roleModal.role}.`);
      setRoleModal(null);
      await loadUsers();
    } catch (err) {
      setRoleModal((prev) => ({ ...prev, error: err.message || 'Role update failed.' }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmStatus = async (event) => {
    event.preventDefault();
    if (!statusModal) return;
    const reason = statusModal.reason.trim();
    if (reason.length < 3) {
      setStatusModal((prev) => ({ ...prev, error: 'Enter a reason (minimum 3 characters).' }));
      return;
    }
    setSubmitting(true);
    try {
      await updateUserStatusApi(statusModal.user.id, {
        isActive: statusModal.nextActive,
        reason,
      });
      toast.success(
        statusModal.nextActive
          ? `Reactivated ${statusModal.user.name}.`
          : `Deactivated ${statusModal.user.name} and revoked all sessions.`
      );
      setStatusModal(null);
      await loadUsers();
    } catch (err) {
      setStatusModal((prev) => ({ ...prev, error: err.message || 'Status update failed.' }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmModeration = async (event) => {
    event.preventDefault();
    if (!modModal) return;
    const reason = modModal.reason.trim();
    if (reason.length < 3) {
      setModModal((prev) => ({ ...prev, error: 'Enter a reason (minimum 3 characters).' }));
      return;
    }
    setSubmitting(true);
    try {
      if (modModal.type === 'cancel') {
        await api.patch(`/hackathons/${modModal.hackathon.id}/cancel`, { reason });
        toast.success(`Cancelled "${modModal.hackathon.title}".`);
      } else {
        await api.delete(`/hackathons/${modModal.hackathon.id}`, { data: { reason } });
        toast.success(`Deleted "${modModal.hackathon.title}".`);
      }
      setModModal(null);
      await loadHackathons();
    } catch (err) {
      setModModal((prev) => ({ ...prev, error: err.message || 'Moderation action failed.' }));
    } finally {
      setSubmitting(false);
    }
  };

  const kpiCards = overview.stats
    ? [
        { label: 'Total Users', value: overview.stats.totalUsers, icon: Users, sub: `${overview.stats.activeUsers} active` },
        { label: 'Hackathons', value: overview.stats.totalHackathons, icon: Trophy, sub: `${overview.stats.publishedHackathons} published` },
        { label: 'Teams Formed', value: overview.stats.totalTeams, icon: Users, sub: 'Across all events' },
        { label: 'Submissions', value: overview.stats.totalSubmissions, icon: FolderGit2, sub: 'Drafts & final' },
        { label: 'Active Judges', value: overview.stats.activeJudges, icon: UserCheck, sub: 'Assigned judges' },
      ]
    : [];

  return (
    <div className="animate-page-in mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
          <Shield className="h-3.5 w-3.5" />
          Administration
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Admin Console</h1>
        <p className="text-sm text-muted-foreground">
          Monitor platform metrics, govern roles and account access, moderate hackathons, and inspect audit logs.
        </p>
      </div>

      <div
        className="flex gap-2 overflow-x-auto border-b border-border pb-3"
        role="tablist"
        aria-label="Admin sections"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <Button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              size="sm"
              variant={active ? 'default' : 'ghost'}
              onClick={() => setActiveTab(tab.id)}
              className="shrink-0"
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </Button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          {overview.loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-24 animate-pulse rounded-xl border border-border bg-muted/50" />
              ))}
            </div>
          ) : overview.error ? (
            <EmptyState
              icon={AlertCircle}
              title="Could not load admin metrics"
              description={overview.error}
              action={
                <Button variant="outline" onClick={loadOverview}>
                  <RefreshCw className="h-4 w-4" />
                  Retry
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {kpiCards.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Card key={item.label}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-muted-foreground">{item.label}</span>
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
                          {item.value}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{item.sub}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-lg">Recent Activity</CardTitle>
                    <CardDescription>Latest security and moderation audit events.</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setActiveTab('audit')}>
                    View all
                  </Button>
                </CardHeader>
                <CardContent>
                  {overview.recentActivity.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      No audit events recorded yet.
                    </p>
                  ) : (
                    <ul className="divide-y divide-border">
                      {overview.recentActivity.map((log) => (
                        <li key={log.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="secondary" className="font-mono text-[11px]">
                                {log.action}
                              </Badge>
                              <span className="truncate text-sm font-medium text-foreground">
                                {typeof log.actor === 'object' ? log.actor.name : 'Admin'}
                              </span>
                            </div>
                            {log.metadata?.reason && (
                              <p className="truncate text-xs text-muted-foreground">
                                Reason: {log.metadata.reason}
                              </p>
                            )}
                          </div>
                          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                            {formatDateTime(log.createdAt)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={userFilters.search}
                onChange={(e) =>
                  setUserFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))
                }
                placeholder="Search by name or email..."
                aria-label="Search users"
                className="pl-9"
              />
            </div>
            <select
              value={userFilters.role}
              onChange={(e) =>
                setUserFilters((prev) => ({ ...prev, role: e.target.value, page: 1 }))
              }
              aria-label="Filter by role"
              className="h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All roles</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </option>
              ))}
            </select>
            <select
              value={userFilters.isActive}
              onChange={(e) =>
                setUserFilters((prev) => ({ ...prev, isActive: e.target.value, page: 1 }))
              }
              aria-label="Filter by status"
              className="h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All statuses</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>

          {usersState.loading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-14 animate-pulse rounded-lg border border-border bg-muted/40" />
              ))}
            </div>
          ) : usersState.error ? (
            <EmptyState
              icon={AlertCircle}
              title="Could not load users"
              description={usersState.error}
              action={
                <Button variant="outline" onClick={loadUsers}>
                  <RefreshCw className="h-4 w-4" />
                  Retry
                </Button>
              }
            />
          ) : usersState.users.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No matching users"
              description="Try clearing or adjusting your search filters."
            />
          ) : (
            <>
              <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left text-sm">
                    <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3 font-medium">User</th>
                        <th className="px-4 py-3 font-medium">Role</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Last Login</th>
                        <th className="px-4 py-3 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {usersState.users.map((row) => {
                        const isSelf = String(row.id) === String(currentUser?.id);
                        return (
                          <tr key={row.id} className="hover:bg-accent/30">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <Avatar
                                  src={row.avatar?.url}
                                  alt={row.name}
                                  fallback={getInitials(row.name)}
                                  className="h-8 w-8"
                                />
                                <div className="min-w-0">
                                  <p className="truncate font-medium text-foreground">{row.name}</p>
                                  <p className="truncate text-xs text-muted-foreground">{row.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <Badge variant={ROLE_VARIANT[row.role] || 'outline'} className="capitalize">
                                {row.role}
                              </Badge>
                            </td>
                            <td className="px-4 py-3">
                              <Badge variant={row.isActive ? 'default' : 'destructive'}>
                                {row.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-xs text-muted-foreground tabular-nums">
                              {formatDateTime(row.lastLoginAt)}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    setRoleModal({
                                      user: row,
                                      role: row.role,
                                      reason: '',
                                      error: '',
                                    })
                                  }
                                >
                                  <UserCog className="h-3.5 w-3.5" />
                                  Role
                                </Button>
                                <Button
                                  size="sm"
                                  variant={row.isActive ? 'ghost' : 'outline'}
                                  disabled={isSelf && row.isActive}
                                  title={isSelf && row.isActive ? 'Cannot deactivate yourself' : undefined}
                                  className={cn(
                                    row.isActive &&
                                      'text-destructive hover:bg-destructive/10 hover:text-destructive'
                                  )}
                                  onClick={() =>
                                    setStatusModal({
                                      user: row,
                                      nextActive: !row.isActive,
                                      reason: '',
                                      error: '',
                                    })
                                  }
                                >
                                  {row.isActive ? 'Deactivate' : 'Activate'}
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
              <Pagination
                pagination={usersState.pagination}
                onPageChange={(page) => setUserFilters((prev) => ({ ...prev, page }))}
              />
            </>
          )}
        </div>
      )}

      {activeTab === 'hackathons' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={hackFilters.search}
                onChange={(e) =>
                  setHackFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))
                }
                placeholder="Search title, theme, or slug..."
                aria-label="Search hackathons"
                className="pl-9"
              />
            </div>
            <select
              value={hackFilters.status}
              onChange={(e) =>
                setHackFilters((prev) => ({ ...prev, status: e.target.value, page: 1 }))
              }
              aria-label="Filter by hackathon status"
              className="h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {hacksState.loading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-lg border border-border bg-muted/40" />
              ))}
            </div>
          ) : hacksState.error ? (
            <EmptyState
              icon={AlertCircle}
              title="Could not load hackathons"
              description={hacksState.error}
              action={
                <Button variant="outline" onClick={loadHackathons}>
                  <RefreshCw className="h-4 w-4" />
                  Retry
                </Button>
              }
            />
          ) : hacksState.hackathons.length === 0 ? (
            <EmptyState
              icon={Trophy}
              title="No hackathons found"
              description="Try changing your search or status filter."
            />
          ) : (
            <>
              <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3 font-medium">Hackathon</th>
                        <th className="px-4 py-3 font-medium">Organizer</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Stats</th>
                        <th className="px-4 py-3 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {hacksState.hackathons.map((item) => (
                        <tr key={item.id} className="hover:bg-accent/30">
                          <td className="px-4 py-3">
                            <p className="font-medium text-foreground">{item.title}</p>
                            <p className="text-xs text-muted-foreground capitalize">
                              {item.mode} · {item.theme}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-xs text-muted-foreground">
                            {typeof item.organizer === 'object' ? (
                              <>
                                <p className="font-medium text-foreground">{item.organizer.name}</p>
                                <p>{item.organizer.email}</p>
                              </>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={item.status} />
                          </td>
                          <td className="px-4 py-3 text-xs text-muted-foreground tabular-nums">
                            {item.registrationCount} reg · {item.submissionCount} proj
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1">
                              <Button variant="ghost" size="icon" asChild aria-label="View hackathon">
                                <Link to={`/hackathons/${item.slug}`}>
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </Link>
                              </Button>
                              <Button variant="ghost" size="icon" asChild aria-label="View analytics">
                                <Link to={`/dashboard/hackathons/${item.id}/analytics`}>
                                  <BarChart3 className="h-3.5 w-3.5" />
                                </Link>
                              </Button>
                              {(item.status === 'draft' || item.status === 'published') && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-amber-600 hover:bg-amber-500/10"
                                  aria-label={`Cancel ${item.title}`}
                                  onClick={() =>
                                    setModModal({ type: 'cancel', hackathon: item, reason: '', error: '' })
                                  }
                                >
                                  <Ban className="h-3.5 w-3.5" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive hover:bg-destructive/10"
                                aria-label={`Delete ${item.title}`}
                                onClick={() =>
                                  setModModal({ type: 'delete', hackathon: item, reason: '', error: '' })
                                }
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
              <Pagination
                pagination={hacksState.pagination}
                onPageChange={(page) => setHackFilters((prev) => ({ ...prev, page }))}
              />
            </>
          )}
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={auditFilters.action}
              onChange={(e) =>
                setAuditFilters((prev) => ({ ...prev, action: e.target.value, page: 1 }))
              }
              aria-label="Filter by audit action"
              className="h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All actions</option>
              {ACTION_OPTIONS.map((action) => (
                <option key={action} value={action}>
                  {action}
                </option>
              ))}
            </select>
            <Input
              value={auditFilters.actor}
              onChange={(e) =>
                setAuditFilters((prev) => ({ ...prev, actor: e.target.value.trim(), page: 1 }))
              }
              placeholder="Filter by actor user ID (24 hex)..."
              aria-label="Filter by actor ID"
              className="sm:col-span-2"
            />
          </div>

          {auditState.loading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-14 animate-pulse rounded-lg border border-border bg-muted/40" />
              ))}
            </div>
          ) : auditState.error ? (
            <EmptyState
              icon={AlertCircle}
              title="Could not load audit logs"
              description={auditState.error}
              action={
                <Button variant="outline" onClick={loadAuditLogs}>
                  <RefreshCw className="h-4 w-4" />
                  Retry
                </Button>
              }
            />
          ) : auditState.logs.length === 0 ? (
            <EmptyState
              icon={Shield}
              title="No audit entries found"
              description="Sensitive actions such as role changes, deactivations, and disqualifications are logged here for 180 days."
            />
          ) : (
            <>
              <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3 font-medium">When</th>
                        <th className="px-4 py-3 font-medium">Actor</th>
                        <th className="px-4 py-3 font-medium">Action</th>
                        <th className="px-4 py-3 font-medium">Entity</th>
                        <th className="px-4 py-3 font-medium">Details</th>
                        <th className="px-4 py-3 font-medium">IP</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {auditState.logs.map((log) => (
                        <tr key={log.id} className="hover:bg-accent/30">
                          <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                            {formatDateTime(log.createdAt)}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <p className="font-medium text-foreground">
                              {typeof log.actor === 'object' ? log.actor.name : log.actor}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant="secondary" className="font-mono text-[11px]">
                              {log.action}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-xs text-muted-foreground">
                            {log.entityType}
                            {log.entityId ? ` · ${log.entityId.slice(-6)}` : ''}
                          </td>
                          <td className="max-w-[260px] truncate px-4 py-3 text-xs text-muted-foreground">
                            {log.metadata?.reason ||
                              (log.metadata?.fromRole
                                ? `${log.metadata.fromRole} → ${log.metadata.toRole}`
                                : log.metadata?.title || '—')}
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-muted-foreground">
                            {log.ip || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
              <Pagination
                pagination={auditState.pagination}
                onPageChange={(page) => setAuditFilters((prev) => ({ ...prev, page }))}
              />
            </>
          )}
        </div>
      )}

      {/* Role change modal */}
      <ResponsiveModal
        open={Boolean(roleModal)}
        onClose={() => !submitting && setRoleModal(null)}
        closeDisabled={submitting}
        title="Change user role"
        description={
          roleModal
            ? `Update role for ${roleModal.user.name} (${roleModal.user.email}). This action is logged.`
            : ''
        }
      >
        {roleModal && (
          <form onSubmit={handleConfirmRole} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-role-select">New role</Label>
              <select
                id="admin-role-select"
                value={roleModal.role}
                onChange={(e) =>
                  setRoleModal((prev) => ({ ...prev, role: e.target.value, error: '' }))
                }
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r.charAt(0).toUpperCase() + r.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-role-reason">Reason (required for audit log)</Label>
              <Textarea
                id="admin-role-reason"
                value={roleModal.reason}
                onChange={(e) =>
                  setRoleModal((prev) => ({ ...prev, reason: e.target.value, error: '' }))
                }
                placeholder="Explain why this role is changing..."
                rows={3}
                maxLength={300}
              />
            </div>
            {roleModal.error && (
              <p className="text-xs text-destructive" role="alert">
                {roleModal.error}
              </p>
            )}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => setRoleModal(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Save role
              </Button>
            </div>
          </form>
        )}
      </ResponsiveModal>

      {/* Status change modal */}
      <ResponsiveModal
        open={Boolean(statusModal)}
        onClose={() => !submitting && setStatusModal(null)}
        closeDisabled={submitting}
        title={statusModal?.nextActive ? 'Activate user account?' : 'Deactivate user account?'}
        description={
          statusModal
            ? statusModal.nextActive
              ? `Allow ${statusModal.user.name} to sign in again.`
              : `Immediately revoke all refresh sessions and block login for ${statusModal.user.name}.`
            : ''
        }
      >
        {statusModal && (
          <form onSubmit={handleConfirmStatus} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-status-reason">Reason (required for audit log)</Label>
              <Textarea
                id="admin-status-reason"
                value={statusModal.reason}
                onChange={(e) =>
                  setStatusModal((prev) => ({ ...prev, reason: e.target.value, error: '' }))
                }
                placeholder="Provide context for this account change..."
                rows={3}
                maxLength={300}
              />
            </div>
            {statusModal.error && (
              <p className="text-xs text-destructive" role="alert">
                {statusModal.error}
              </p>
            )}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => setStatusModal(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant={statusModal.nextActive ? 'default' : 'destructive'}
                disabled={submitting}
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {statusModal.nextActive ? 'Activate account' : 'Deactivate account'}
              </Button>
            </div>
          </form>
        )}
      </ResponsiveModal>

      {/* Hackathon moderation modal */}
      <ResponsiveModal
        open={Boolean(modModal)}
        onClose={() => !submitting && setModModal(null)}
        closeDisabled={submitting}
        title={modModal?.type === 'delete' ? 'Delete hackathon permanently?' : 'Cancel hackathon?'}
        description={
          modModal
            ? `${modModal.hackathon.title}: ${
                modModal.type === 'delete'
                  ? 'Permanently removes the hackathon and its banner (blocked if active registrations exist).'
                  : 'Marks this hackathon cancelled for all participants.'
              }`
            : ''
        }
      >
        {modModal && (
          <form onSubmit={handleConfirmModeration} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-mod-reason">Moderation reason (required)</Label>
              <Textarea
                id="admin-mod-reason"
                value={modModal.reason}
                onChange={(e) =>
                  setModModal((prev) => ({ ...prev, reason: e.target.value, error: '' }))
                }
                placeholder="Type the reason for this moderation action..."
                rows={3}
                maxLength={300}
              />
            </div>
            {modModal.error && (
              <p className="text-xs text-destructive" role="alert">
                {modModal.error}
              </p>
            )}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => setModModal(null)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="destructive" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {modModal.type === 'delete' ? 'Delete permanently' : 'Cancel hackathon'}
              </Button>
            </div>
          </form>
        )}
      </ResponsiveModal>
    </div>
  );
}
