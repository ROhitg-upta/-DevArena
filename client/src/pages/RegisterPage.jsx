import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Code2, Eye, EyeOff, Lock, Mail, Trophy, User } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const ROLE_OPTIONS = [
  {
    value: 'participant',
    label: 'Participant',
    icon: Code2,
  },
  {
    value: 'organizer',
    label: 'Organizer',
    icon: Trophy,
  },
];

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'participant',
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = 'Name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (form.password.length < 8) {
      nextErrors.password = 'Use at least 8 characters with upper, lower, and a number.';
    }
    if (!acceptedTerms) {
      nextErrors.terms = 'Please accept the platform guidelines to continue.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setError('');
    setFieldErrors({});

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      navigate('/profile', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not create account.');
      const issues = err?.data?.errors;
      if (Array.isArray(issues)) {
        const mapped = {};
        for (const issue of issues) {
          const key = issue.field.replace(/^body\./, '');
          mapped[key] = issue.message;
        }
        setFieldErrors(mapped);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      overline="GET STARTED"
      headline="Start building with teams who ship."
      subcopy="Create a free builder or organizer account in under a minute. No credit card required."
    >
      <div className="space-y-6">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-foreground">
            Create account
          </h2>
          <p className="text-sm text-muted-foreground">
            Choose your role below — you can manage events or join teams immediately.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-[14px] border border-destructive/30 bg-destructive-surface px-4 py-3 text-sm font-medium text-destructive"
            >
              {error}
            </div>
          )}

          {/* Segmented Role Control */}
          <fieldset className="space-y-2">
            <Label asChild>
              <legend>I am joining as</legend>
            </Label>
            <div className="grid grid-cols-2 gap-1 rounded-full border border-hairline bg-surface-inset p-1">
              {ROLE_OPTIONS.map(({ value, label, icon: Icon }) => {
                const selected = form.role === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setForm((prev) => ({ ...prev, role: value }))}
                    className={cn(
                      'inline-flex h-10 items-center justify-center gap-2 rounded-full text-sm font-medium transition-[background-color,color,box-shadow] cursor-pointer',
                      selected
                        ? 'bg-card text-foreground shadow-[var(--elev-xs)]'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <Icon className={cn('h-4 w-4', selected && 'text-primary')} strokeWidth={1.75} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
            {fieldErrors.role && (
              <p role="alert" className="text-xs font-medium text-destructive">
                {fieldErrors.role}
              </p>
            )}
          </fieldset>

          <Input
            id="register-name"
            name="name"
            label="Full name"
            autoComplete="name"
            placeholder="Alex Rivera"
            value={form.name}
            onChange={handleChange}
            error={fieldErrors.name}
            leftIcon={<User strokeWidth={1.75} />}
            required
          />

          <Input
            id="register-email"
            name="email"
            type="email"
            label="Email address"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            error={fieldErrors.email}
            leftIcon={<Mail strokeWidth={1.75} />}
            required
          />

          <Input
            id="register-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            label="Password"
            autoComplete="new-password"
            placeholder="Min. 8 characters"
            value={form.password}
            onChange={handleChange}
            error={fieldErrors.password}
            helperText="Include uppercase, lowercase, and at least one number."
            leftIcon={<Lock strokeWidth={1.75} />}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
            required
          />

          <div className="space-y-1">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-foreground-secondary">
              <Checkbox
                className="mt-0.5"
                checked={acceptedTerms}
                onCheckedChange={(checked) => {
                  setAcceptedTerms(Boolean(checked));
                  if (fieldErrors.terms) setFieldErrors((prev) => ({ ...prev, terms: '' }));
                }}
              />
              <span>
                I agree to follow event fair-play rules and community guidelines on DevArena.
              </span>
            </label>
            {fieldErrors.terms && (
              <p role="alert" className="text-xs font-medium text-destructive">
                {fieldErrors.terms}
              </p>
            )}
          </div>

          <Button type="submit" size="lg" className="w-full" loading={submitting}>
            Create account
          </Button>
        </form>

        <p className="border-t border-hairline pt-5 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
