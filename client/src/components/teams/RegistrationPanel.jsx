import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Plus,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  cancelRegistrationApi,
  getMyRegistrationApi,
  registerForHackathonApi,
} from '@/api/registration.api';
import { createTeamApi, joinTeamApi } from '@/api/team.api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/hackathons/ConfirmDialog';
import { CountdownTimer } from '@/components/hackathons/CountdownTimer';
import { CreateTeamDialog } from './CreateTeamDialog';
import { JoinTeamDialog } from './JoinTeamDialog';

export function RegistrationPanel({ hackathon, onRegistrationChange, onShare, copied = false }) {
  const { isAuthenticated, isInitializing } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [registration, setRegistration] = useState(null);
  const [loading, setLoading] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [teamSubmitting, setTeamSubmitting] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  const isDeadlinePassed = new Date() > new Date(hackathon.registrationDeadline);
  const isPublished = hackathon.status === 'published';

  const disabledReason = !isPublished
    ? hackathon.status === 'cancelled'
      ? 'This hackathon has been cancelled.'
      : hackathon.status === 'completed'
        ? 'This hackathon has already ended.'
        : 'Registration opens once published.'
    : isDeadlinePassed
      ? 'Registration deadline has passed.'
      : '';

  const loadRegistration = useCallback(async () => {
    if (!isAuthenticated || !hackathon?.id) {
      setRegistration(null);
      return;
    }
    setLoading(true);
    try {
      const response = await getMyRegistrationApi(hackathon.id);
      setRegistration(response.data?.registration || null);
    } catch {
      setRegistration(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, hackathon?.id]);

  useEffect(() => {
    loadRegistration();
  }, [loadRegistration]);

  const handleRegister = async () => {
    setRegistering(true);
    try {
      const response = await registerForHackathonApi(hackathon.id);
      setRegistration(response.data.registration);
      toast.success('You are registered! Create or join a team next.', 'Registration confirmed');
      onRegistrationChange?.();
    } catch (err) {
      toast.error(err.message || 'Could not complete registration.');
    } finally {
      setRegistering(false);
    }
  };

  const handleCancelRegistration = async () => {
    setCancelling(true);
    try {
      await cancelRegistrationApi(hackathon.id);
      setRegistration(null);
      setCancelConfirmOpen(false);
      toast.success('Registration cancelled.');
      onRegistrationChange?.();
    } catch (err) {
      setCancelConfirmOpen(false);
      toast.error(err.message || 'Could not cancel registration.');
    } finally {
      setCancelling(false);
    }
  };

  const handleCreateTeam = async (name) => {
    setTeamSubmitting(true);
    try {
      await createTeamApi({ hackathonId: hackathon.id, name });
      setCreateOpen(false);
      toast.success(`Team "${name}" created! Share your invite code with teammates.`);
      await loadRegistration();
      navigate('/teams');
    } finally {
      setTeamSubmitting(false);
    }
  };

  const handleJoinTeam = async (inviteCode) => {
    setTeamSubmitting(true);
    try {
      const response = await joinTeamApi(inviteCode);
      setJoinOpen(false);
      toast.success(`Joined team "${response.data.team.name}"!`);
      await loadRegistration();
      navigate('/teams');
    } finally {
      setTeamSubmitting(false);
    }
  };

  return (
    <Card variant="hero" id="registration-panel" className="scroll-mt-28">
      <CardHeader className="space-y-4 pb-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Registration
          </CardTitle>
          <span className="font-mono text-xs font-medium text-foreground tabular-nums">
            {hackathon.registrationCount} joined
          </span>
        </div>

        <CountdownTimer deadline={hackathon.registrationDeadline} prominent />

        <div className="grid grid-cols-2 gap-3 rounded-[16px] border border-hairline bg-surface-inset p-3.5 text-xs">
          <div>
            <span className="block text-muted-foreground">Prize Pool</span>
            <strong className="mt-0.5 inline-flex items-center gap-1 font-display text-base font-semibold text-foreground tabular-nums">
              <Trophy className="h-3.5 w-3.5 text-primary" strokeWidth={2} />
              {hackathon.prizePool > 0
                ? `$${Number(hackathon.prizePool).toLocaleString()}`
                : 'Swag'}
            </strong>
          </div>
          <div>
            <span className="block text-muted-foreground">Team Size</span>
            <strong className="mt-0.5 inline-flex items-center gap-1 font-display text-base font-semibold text-foreground tabular-nums">
              <Users className="h-3.5 w-3.5 text-primary" strokeWidth={2} />
              {hackathon.minTeamSize === hackathon.maxTeamSize
                ? `${hackathon.maxTeamSize}`
                : `${hackathon.minTeamSize}–${hackathon.maxTeamSize}`}
            </strong>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-0">
        {isInitializing || loading ? (
          <div className="skeleton-shimmer h-12 w-full rounded-full" />
        ) : !isAuthenticated ? (
          <div className="space-y-2.5">
            <Button size="lg" className="w-full" asChild>
              <Link to="/login">Sign in to register</Link>
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              New to DevArena?{' '}
              <Link to="/register" className="font-medium text-primary hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        ) : registration ? (
          <div className="space-y-3">
            <div className="flex items-start gap-2.5 rounded-[16px] border border-success/25 bg-success-surface p-3.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" strokeWidth={2} />
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-foreground">You are registered</p>
                <p className="text-xs text-muted-foreground">
                  {registration.team
                    ? 'Your team slot is confirmed for this event.'
                    : 'Next step: create a team or join one with an invite code.'}
                </p>
              </div>
            </div>

            {registration.team && typeof registration.team === 'object' ? (
              <div className="space-y-2.5 rounded-[16px] border border-hairline bg-surface-inset p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {registration.team.name}
                  </span>
                  <Badge variant="ember" size="sm" className="capitalize">
                    {registration.team.status}
                  </Badge>
                </div>
                <p className="font-mono text-xs text-muted-foreground tabular-nums">
                  {registration.team.memberCount} / {registration.team.maxSize} members
                </p>
                <Button variant="secondary" size="sm" className="w-full" asChild>
                  <Link to="/teams">
                    Open Team Lobby
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                <Button className="w-full" onClick={() => setCreateOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Create a team
                </Button>
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => setJoinOpen(true)}
                >
                  <Users className="h-4 w-4" />
                  Join with invite code
                </Button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setCancelConfirmOpen(true)}
              className="w-full text-center text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-destructive hover:underline cursor-pointer"
            >
              Cancel registration
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <span title={disabledReason || undefined} className="block">
              <Button
                size="lg"
                className="w-full"
                disabled={Boolean(disabledReason) || registering}
                onClick={handleRegister}
              >
                {registering ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Registering...
                  </>
                ) : (
                  <>
                    <UserCheck className="h-4 w-4" />
                    Register now
                  </>
                )}
              </Button>
            </span>
            {disabledReason && (
              <p className="text-center text-xs text-muted-foreground">{disabledReason}</p>
            )}
          </div>
        )}

        {onShare && (
          <Button variant="secondary" size="sm" className="w-full" onClick={onShare}>
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Link copied' : 'Share event'}
          </Button>
        )}
      </CardContent>

      <CreateTeamDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateTeam}
        hackathonTitle={hackathon.title}
        minTeamSize={hackathon.minTeamSize}
        maxTeamSize={hackathon.maxTeamSize}
        submitting={teamSubmitting}
      />

      <JoinTeamDialog
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
        onSubmit={handleJoinTeam}
        submitting={teamSubmitting}
      />

      <ConfirmDialog
        open={cancelConfirmOpen}
        title="Cancel registration?"
        description="You will be removed from this hackathon. If you are a solo team leader, your team will also be removed."
        confirmLabel="Cancel registration"
        variant="destructive"
        loading={cancelling}
        onConfirm={handleCancelRegistration}
        onClose={() => setCancelConfirmOpen(false)}
      />
    </Card>
  );
}
