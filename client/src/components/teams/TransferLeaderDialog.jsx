import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ResponsiveModal } from '@/components/ui/responsive-modal';

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'TM';

export function TransferLeaderDialog({
  open,
  onClose,
  candidates = [],
  preselectedUserId = '',
  onConfirm,
  submitting = false,
}) {
  const [selectedId, setSelectedId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setSelectedId(preselectedUserId || candidates[0]?.user?.id || '');
      setError('');
    }
  }, [open, preselectedUserId, candidates]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedId) {
      setError('Select a teammate to become the new leader.');
      return;
    }
    setError('');
    try {
      await onConfirm(selectedId);
    } catch (err) {
      setError(err.message || 'Could not transfer leadership.');
    }
  };

  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      closeDisabled={submitting}
      title="Transfer leadership"
      description="The selected member will gain full control to lock the team, remove members, and regenerate invite codes."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {candidates.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Add another teammate before transferring leadership.
          </p>
        ) : (
          <fieldset className="space-y-2">
            <legend className="sr-only">Choose new leader</legend>
            {candidates.map((member) => {
              const profile = member.user;
              const selected = selectedId === profile.id;
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => setSelectedId(profile.id)}
                  aria-pressed={selected}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors cursor-pointer',
                    selected
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-background hover:bg-accent/50'
                  )}
                >
                  <Avatar
                    src={profile.avatar?.url}
                    alt={profile.name}
                    fallback={getInitials(profile.name)}
                    className="h-9 w-9"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{profile.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {profile.college || 'Team member'}
                    </p>
                  </div>
                </button>
              );
            })}
          </fieldset>
        )}

        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting || candidates.length === 0}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Transferring...
              </>
            ) : (
              'Transfer leadership'
            )}
          </Button>
        </div>
      </form>
    </ResponsiveModal>
  );
}
