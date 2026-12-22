import { useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/hackathons/ConfirmDialog';

export function InviteCodeCard({
  inviteCode,
  canRegenerate = false,
  onRegenerate,
  regenerating = false,
}) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = inviteCode;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    toast.success('Invite code copied to clipboard.');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleConfirmRegenerate = async () => {
    setConfirmOpen(false);
    await onRegenerate?.();
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Team invite code</p>
          <p
            className="font-mono text-2xl font-bold tracking-[0.2em] text-foreground select-all"
            aria-label={`Invite code ${inviteCode}`}
          >
            {inviteCode}
          </p>
          <p className="text-xs text-muted-foreground">
            Share with teammates so they can join your team.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </Button>

          {canRegenerate && (
            <Button
              variant="ghost"
              size="sm"
              disabled={regenerating}
              onClick={() => setConfirmOpen(true)}
            >
              <RefreshCw className={regenerating ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} />
              Regenerate
            </Button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Regenerate invite code?"
        description="The current invite code will immediately stop working. Any teammate who has not joined yet will need the new code."
        confirmLabel="Regenerate code"
        loading={regenerating}
        onConfirm={handleConfirmRegenerate}
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  );
}
