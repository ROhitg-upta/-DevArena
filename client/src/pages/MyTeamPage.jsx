import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRightLeft,
  Crown,
  ExternalLink,
  Lock,
  LogOut,
  MoreVertical,
  RefreshCw,
  UserMinus,
  Users,
} from 'lucide-react';
import {
  getMyTeamsApi,
  joinTeamApi,
  leaveTeamApi,
  lockTeamApi,
  regenerateInviteApi,
  removeTeamMemberApi,
  transferLeaderApi,
} from '@/api/team.api';
import { getMySubmissionsApi } from '@/api/submission.api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ConfirmDialog } from '@/components/hackathons/ConfirmDialog';
import { CountdownTimer } from '@/components/hackathons/CountdownTimer';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { InviteCodeCard } from '@/components/teams/InviteCodeCard';
import { JoinTeamDialog } from '@/components/teams/JoinTeamDialog';
import { TeamCapacityBar } from '@/components/teams/TeamCapacityBar';
import { TransferLeaderDialog } from '@/components/teams/TransferLeaderDialog';
import { TeamSubmissionCard } from '@/components/submissions/TeamSubmissionCard';
import { TeamChatPanel } from '@/components/teams/TeamChatPanel';

const TEAM_STATUS_VARIANT = {
  forming: 'outline',
  complete: 'default',
  locked: 'success',
};

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'TM';

export function MyTeamPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [teams, setTeams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState('');

  const [joinOpen, setJoinOpen] = useState(false);
  const [joining, setJoining] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [lockConfirmOpen, setLockConfirmOpen] = useState(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferPreselect, setTransferPreselect] = useState('');
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [onlineUserIds, setOnlineUserIds] = useState([]);

  const handlePresenceChange = useCallback((ids = []) => {
    setOnlineUserIds(ids);
  }, []);

  const handleRemovedFromTeam = useCallback(
    (removedTeamId) => {
      setTeams((prev) => prev.filter((item) => item.id !== removedTeamId));
      setSelectedTeamId((prev) => (prev === removedTeamId ? '' : prev));
    },
    []
  );

  const loadTeams = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [teamsRes, subsRes] = await Promise.all([
        getMyTeamsApi(),
        getMySubmissionsApi().catch(() => ({ data: { submissions: [] } })),
      ]);
      const list = teamsRes.data?.teams || [];
      setTeams(list);
      setSubmissions(subsRes.data?.submissions || []);
      setSelectedTeamId((prev) =>
        list.some((item) => item.id === prev) ? prev : list[0]?.id || ''
      );
    } catch (err) {
      setError(err.message || 'Could not load your teams.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  const activeTeam = teams.find((t) => t.id === selectedTeamId) || teams[0] || null;
  const activeTeamId = activeTeam?.id || '';

  useEffect(() => {
    setOnlineUserIds([]);
  }, [activeTeamId]);
  const isLeader =
    activeTeam && user && String(activeTeam.leaderId) === String(user.id);
  const isAdmin = user?.role === 'admin';
  const canManageTeam = Boolean(isLeader || isAdmin);
  const minTeamSize = activeTeam?.hackathon?.minTeamSize ?? 1;

  const lockDisabledReason = !activeTeam
    ? ''
    : activeTeam.status === 'locked'
      ? 'Team is already locked.'
      : activeTeam.memberCount < minTeamSize
        ? `Requires at least ${minTeamSize} member${minTeamSize === 1 ? '' : 's'} to lock.`
        : '';

  const leaveDisabledReason = !activeTeam
    ? ''
    : isLeader && activeTeam.memberCount > 1
      ? 'Transfer leadership before leaving the team.'
      : activeTeam.status === 'locked' &&
          activeTeam.memberCount > 1 &&
          activeTeam.memberCount - 1 < minTeamSize
        ? `Locked team cannot drop below ${minTeamSize} member${minTeamSize === 1 ? '' : 's'}.`
        : '';

  const removeDisabledReason = (team) =>
    team?.status === 'locked' && team.memberCount - 1 < (team.hackathon?.minTeamSize ?? 1)
      ? `Locked team cannot drop below ${team.hackathon?.minTeamSize ?? 1} member(s).`
      : '';

  const replaceTeam = (updatedTeam) => {
    setTeams((prev) => prev.map((item) => (item.id === updatedTeam.id ? updatedTeam : item)));
  };

  const handleJoin = async (inviteCode) => {
    setJoining(true);
    const snapshot = teams;
    const prevSelected = selectedTeamId;
    const optimisticId = `optimistic-${Date.now()}`;
    const optimisticTeam = {
      id: optimisticId,
      name: `Joining ${inviteCode}...`,
      inviteCode,
      status: 'forming',
      memberCount: 1,
      maxSize: 4,
      leaderId: user?.id || '',
      hackathon: { title: 'Syncing team details...', minTeamSize: 1, maxTeamSize: 4 },
      members: user
        ? [
            {
              user: {
                id: user.id,
                name: user.name,
                avatar: user.avatar,
                college: user.college,
                githubUsername: user.githubUsername,
              },
              isLeader: false,
              role: 'member',
            },
          ]
        : [],
      optimistic: true,
    };

    setTeams((prev) => [optimisticTeam, ...prev]);
    setSelectedTeamId(optimisticId);

    try {
      const response = await joinTeamApi(inviteCode);
      const joined = response.data.team;
      setTeams((prev) => [joined, ...prev.filter((item) => item.id !== optimisticId && item.id !== joined.id)]);
      setSelectedTeamId(joined.id);
      setJoinOpen(false);
      toast.success(`Joined "${joined.name}"!`);
    } catch (err) {
      setTeams(snapshot);
      setSelectedTeamId(prevSelected);
      toast.error(err.message || 'Failed to join team.');
      throw err;
    } finally {
      setJoining(false);
    }
  };

  const handleLeave = async () => {
    if (!activeTeam) return;
    setActionLoading(true);
    const snapshot = teams;
    const prevSelected = selectedTeamId;
    const leavingId = activeTeam.id;
    const remaining = teams.filter((item) => item.id !== leavingId);

    // Optimistically remove team immediately, rolling back cleanly if request fails
    setTeams(remaining);
    setSelectedTeamId(remaining[0]?.id || '');
    setLeaveConfirmOpen(false);

    try {
      const response = await leaveTeamApi(leavingId);
      toast.success(
        response.data?.disbanded
          ? 'Team disbanded.'
          : 'You left the team.'
      );
    } catch (err) {
      setTeams(snapshot);
      setSelectedTeamId(prevSelected);
      toast.error(err.message || 'Could not leave team.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLock = async () => {
    if (!activeTeam) return;
    setActionLoading(true);
    try {
      const response = await lockTeamApi(activeTeam.id);
      replaceTeam(response.data.team);
      setLockConfirmOpen(false);
      toast.success('Team locked and ready for submission.');
    } catch (err) {
      setLockConfirmOpen(false);
      toast.error(err.message || 'Could not lock team.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRegenerate = async () => {
    if (!activeTeam) return;
    setRegenerating(true);
    try {
      const response = await regenerateInviteApi(activeTeam.id);
      replaceTeam(response.data.team);
      toast.success('New invite code generated. The old code is now invalid.');
    } catch (err) {
      toast.error(err.message || 'Could not regenerate invite code.');
    } finally {
      setRegenerating(false);
    }
  };

  const handleTransfer = async (newLeaderId) => {
    if (!activeTeam) return;
    setActionLoading(true);
    try {
      const response = await transferLeaderApi(activeTeam.id, newLeaderId);
      replaceTeam(response.data.team);
      setTransferOpen(false);
      setTransferPreselect('');
      toast.success('Team leadership transferred.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!activeTeam || !memberToRemove) return;
    setActionLoading(true);
    try {
      const response = await removeTeamMemberApi(activeTeam.id, memberToRemove.user.id);
      replaceTeam(response.data.team);
      toast.success(`Removed ${memberToRemove.user.name} from the team.`);
      setMemberToRemove(null);
    } catch (err) {
      setMemberToRemove(null);
      toast.error(err.message || 'Could not remove member.');
    } finally {
      setActionLoading(false);
    }
  };

  const transferCandidates = activeTeam
    ? activeTeam.members.filter((m) => !m.isLeader)
    : [];

  return (
    <div className="animate-page-in mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">My Teams</h1>
          <p className="text-sm text-muted-foreground">
            Manage your roster, invite teammates, and lock teams before kickoff.
          </p>
        </div>

        <Button size="sm" onClick={() => setJoinOpen(true)} className="w-full sm:w-auto">
          <Users className="h-4 w-4" />
          Join with invite code
        </Button>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="h-36 w-full animate-pulse rounded-xl border border-border bg-muted/50" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="h-24 animate-pulse rounded-xl border border-border bg-muted/50" />
            <div className="h-24 animate-pulse rounded-xl border border-border bg-muted/50" />
          </div>
        </div>
      ) : error ? (
        <EmptyState
          icon={AlertCircle}
          title="Could not load teams"
          description={error}
          action={
            <Button variant="outline" onClick={loadTeams}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          }
        />
      ) : !activeTeam ? (
        <EmptyState
          icon={Users}
          title="No teams yet"
          description="Register for a published hackathon to create a team, or join an existing team using a 6-character invite code."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={() => setJoinOpen(true)}>Join with invite code</Button>
              <Button variant="outline" asChild>
                <Link to="/hackathons">Browse Hackathons</Link>
              </Button>
            </div>
          }
        />
      ) : (
        <div className="space-y-6">
          {teams.length > 1 && (
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Select team">
              {teams.map((item) => {
                const active = item.id === activeTeam.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedTeamId(item.id)}
                    className={cn(
                      'rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer',
                      active
                        ? 'border-primary bg-primary/10 text-foreground'
                        : 'border-border bg-card text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>
          )}

          <Card>
            <CardHeader className="space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle className="truncate text-2xl">{activeTeam.name}</CardTitle>
                    <Badge
                      variant={TEAM_STATUS_VARIANT[activeTeam.status] || 'secondary'}
                      className="capitalize"
                    >
                      {activeTeam.status === 'locked' && <Lock className="h-3 w-3" />}
                      {activeTeam.status}
                    </Badge>
                  </div>
                  {activeTeam.hackathon && typeof activeTeam.hackathon === 'object' && (
                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                      {activeTeam.hackathon.slug ? (
                        <Link
                          to={`/hackathons/${activeTeam.hackathon.slug}`}
                          className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                        >
                          {activeTeam.hackathon.title}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <span>{activeTeam.hackathon.title}</span>
                      )}
                      {activeTeam.hackathon.registrationDeadline && (
                        <CountdownTimer deadline={activeTeam.hackathon.registrationDeadline} />
                      )}
                    </div>
                  )}
                </div>

                {!activeTeam.optimistic && (
                  <div className="flex flex-wrap gap-2">
                    {canManageTeam && (
                      <>
                        <span title={lockDisabledReason || undefined}>
                          <Button
                            size="sm"
                            disabled={Boolean(lockDisabledReason)}
                            onClick={() => setLockConfirmOpen(true)}
                          >
                            <Lock className="h-3.5 w-3.5" />
                            Lock team
                          </Button>
                        </span>
                        <span
                          title={
                            transferCandidates.length === 0
                              ? 'Add another teammate before transferring leadership.'
                              : undefined
                          }
                        >
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={transferCandidates.length === 0}
                            onClick={() => {
                              setTransferPreselect('');
                              setTransferOpen(true);
                            }}
                          >
                            <ArrowRightLeft className="h-3.5 w-3.5" />
                            Transfer
                          </Button>
                        </span>
                      </>
                    )}

                    <span title={leaveDisabledReason || undefined}>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={Boolean(leaveDisabledReason)}
                        onClick={() => setLeaveConfirmOpen(true)}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        {isLeader && activeTeam.memberCount === 1 ? 'Disband' : 'Leave'}
                      </Button>
                    </span>
                  </div>
                )}
              </div>

              <TeamCapacityBar
                current={activeTeam.memberCount}
                max={activeTeam.maxSize}
                min={minTeamSize}
              />

              {(leaveDisabledReason || (canManageTeam && lockDisabledReason && activeTeam.status !== 'locked')) && (
                <p className="text-xs text-muted-foreground">
                  {leaveDisabledReason || lockDisabledReason}
                </p>
              )}
            </CardHeader>

            {activeTeam.inviteCode && !activeTeam.optimistic && (
              <CardContent className="pt-0">
                <InviteCodeCard
                  inviteCode={activeTeam.inviteCode}
                  canRegenerate={canManageTeam}
                  onRegenerate={handleRegenerate}
                  regenerating={regenerating}
                />
              </CardContent>
            )}
          </Card>

          <TeamSubmissionCard
            team={activeTeam}
            isLeader={Boolean(isLeader)}
            submission={
              submissions.find(
                (item) =>
                  (typeof item.team === 'object' ? item.team.id : item.team) === activeTeam.id
              ) || null
            }
          />

          <section className="space-y-3" aria-labelledby="roster-heading">
            <div className="flex items-center justify-between">
              <h2 id="roster-heading" className="text-lg font-semibold tracking-tight">
                Team Roster
              </h2>
              <span className="text-xs text-muted-foreground tabular-nums">
                {activeTeam.memberCount} of {activeTeam.maxSize} slots filled
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {activeTeam.members.map((member) => {
                const profile = member.user;
                const memberId = profile?.id || String(profile);
                const disableRemove = removeDisabledReason(activeTeam);

                return (
                  <Card key={memberId} className="transition-colors hover:border-border/80">
                    <CardHeader className="flex flex-row items-center justify-between gap-3 p-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative h-10 w-10 shrink-0">
                          <Avatar
                            src={profile?.avatar?.url}
                            alt={profile?.name}
                            fallback={getInitials(profile?.name)}
                            className="h-10 w-10"
                          />
                          {onlineUserIds.includes(String(memberId)) && (
                            <span
                              className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-card"
                              title="Online in team chat"
                            />
                          )}
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {profile?.name || 'Member'}
                            </p>
                            {member.isLeader && (
                              <Badge variant="default" className="gap-1 py-0 text-[10px]">
                                <Crown className="h-2.5 w-2.5" />
                                Leader
                              </Badge>
                            )}
                          </div>
                          <CardDescription className="truncate text-xs">
                            {profile?.college || (profile?.githubUsername ? `@${profile.githubUsername}` : 'Participant')}
                          </CardDescription>
                        </div>
                      </div>

                      {canManageTeam && !member.isLeader && !activeTeam.optimistic && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Manage ${profile?.name}`}
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent className="w-48">
                            <DropdownMenuItem
                              onSelect={() => {
                                setTransferPreselect(memberId);
                                setTransferOpen(true);
                              }}
                            >
                              <ArrowRightLeft className="h-4 w-4" />
                              Make leader
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={Boolean(disableRemove)}
                              title={disableRemove || undefined}
                              onSelect={() => setMemberToRemove(member)}
                              className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                            >
                              <UserMinus className="h-4 w-4" />
                              Remove member
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          </section>

          {!activeTeam.optimistic && (
            <TeamChatPanel
              key={activeTeam.id}
              team={activeTeam}
              onPresenceChange={handlePresenceChange}
              onRemoved={handleRemovedFromTeam}
            />
          )}
        </div>
      )}

      <JoinTeamDialog
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
        onSubmit={handleJoin}
        submitting={joining}
      />

      <TransferLeaderDialog
        open={transferOpen}
        onClose={() => {
          setTransferOpen(false);
          setTransferPreselect('');
        }}
        candidates={transferCandidates}
        preselectedUserId={transferPreselect}
        onConfirm={handleTransfer}
        submitting={actionLoading}
      />

      <ConfirmDialog
        open={lockConfirmOpen}
        title="Lock team roster?"
        description="Locking stops new members from joining. You will not be able to reduce team size below the hackathon minimum once locked."
        confirmLabel="Lock team"
        loading={actionLoading}
        onConfirm={handleLock}
        onClose={() => setLockConfirmOpen(false)}
      />

      <ConfirmDialog
        open={leaveConfirmOpen}
        title={isLeader && activeTeam?.memberCount === 1 ? 'Disband team?' : 'Leave team?'}
        description={
          isLeader && activeTeam?.memberCount === 1
            ? 'You are the only member. Leaving will permanently delete this team, while keeping you registered for the hackathon.'
            : 'You will be removed from this team and can create or join another team before the event starts.'
        }
        confirmLabel={isLeader && activeTeam?.memberCount === 1 ? 'Disband team' : 'Leave team'}
        variant="destructive"
        loading={actionLoading}
        onConfirm={handleLeave}
        onClose={() => setLeaveConfirmOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(memberToRemove)}
        title="Remove team member?"
        description={
          memberToRemove
            ? `Remove ${memberToRemove.user?.name} from "${activeTeam?.name}"? They will stay registered for the hackathon and can join another team.`
            : ''
        }
        confirmLabel="Remove member"
        variant="destructive"
        loading={actionLoading}
        onConfirm={handleRemoveMember}
        onClose={() => setMemberToRemove(null)}
      />
    </div>
  );
}
