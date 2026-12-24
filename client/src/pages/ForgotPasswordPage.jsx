import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Info, Mail } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <AuthShell
      overline="ACCOUNT RECOVERY"
      headline="Let’s get you back in."
      subcopy="Password recovery is handled securely by workspace administrators while email delivery is being configured."
    >
      <div className="space-y-6">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-foreground">
            Reset password
          </h2>
          <p className="text-sm text-muted-foreground">
            Enter the email linked to your DevArena account.
          </p>
        </div>

        {submitted ? (
          <div
            role="status"
            className="space-y-3 rounded-[16px] border border-info/25 bg-info-surface p-4 text-sm text-info"
          >
            <div className="flex items-center gap-2 font-semibold">
              <Info className="h-4 w-4 shrink-0" />
              Self-service reset email unavailable
            </div>
            <p className="leading-relaxed">
              This DevArena instance does not have outbound password-reset email configured yet.
              Please ask a platform administrator to reset access for <strong>{email}</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              id="forgot-email"
              type="email"
              label="Email address"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              error={error}
              leftIcon={<Mail strokeWidth={1.75} />}
              required
            />
            <Button type="submit" size="lg" className="w-full">
              Continue
            </Button>
          </form>
        )}

        <div className="border-t border-hairline pt-5 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to sign in
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
