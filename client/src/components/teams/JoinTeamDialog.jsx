import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ResponsiveModal } from '@/components/ui/responsive-modal';

export function JoinTeamDialog({ open, onClose, onSubmit, submitting = false }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setCode('');
      setError('');
    }
  }, [open]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(cleaned)) {
      setError('Enter a valid 6-character invite code.');
      return;
    }
    setError('');
    try {
      await onSubmit(cleaned);
    } catch (err) {
      setError(err.message || 'Could not join team.');
    }
  };

  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      closeDisabled={submitting}
      title="Join a team"
      description="Enter the 6-character invite code shared by your team leader."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="join-invite-code">Invite code</Label>
          <Input
            id="join-invite-code"
            placeholder="ABC234"
            value={code}
            onChange={(e) => {
              const sanitized = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
              setCode(sanitized);
              if (error) setError('');
            }}
            className="text-center font-mono text-lg tracking-[0.25em] uppercase"
            autoComplete="off"
            inputMode="text"
          />
          {error && (
            <p role="alert" className="text-xs text-destructive">
              {error}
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
                Joining...
              </>
            ) : (
              'Join team'
            )}
          </Button>
        </div>
      </form>
    </ResponsiveModal>
  );
}
