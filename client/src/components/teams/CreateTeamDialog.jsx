import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ResponsiveModal } from '@/components/ui/responsive-modal';

export function CreateTeamDialog({
  open,
  onClose,
  onSubmit,
  hackathonTitle = '',
  minTeamSize = 1,
  maxTeamSize = 4,
  submitting = false,
}) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName('');
      setError('');
    }
  }, [open]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 3 || trimmed.length > 40) {
      setError('Team name must be between 3 and 40 characters.');
      return;
    }
    setError('');
    try {
      await onSubmit(trimmed);
    } catch (err) {
      setError(err.message || 'Could not create team.');
    }
  };

  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      closeDisabled={submitting}
      title="Create a team"
      description={
        hackathonTitle
          ? `${hackathonTitle} allows ${minTeamSize === maxTeamSize ? maxTeamSize : `${minTeamSize}–${maxTeamSize}`} member(s) per team.`
          : 'Pick a unique team name. You will become the team leader.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="create-team-name">Team name</Label>
          <Input
            id="create-team-name"
            placeholder="e.g. Null Pointers"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            maxLength={40}
            autoComplete="off"
          />
          {error ? (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              3–40 characters. Must be unique for this hackathon.
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              'Create team'
            )}
          </Button>
        </div>
      </form>
    </ResponsiveModal>
  );
}
