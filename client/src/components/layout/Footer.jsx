import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Code2, Globe, Mail } from 'lucide-react';
import { DevArenaLogo } from '@/components/brand/DevArenaLogo';
import { GridBackdrop } from '@/components/ui/grid-backdrop';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const FOOTER_COLUMNS = [
  {
    heading: 'Product',
    links: [
      { label: 'Explore Hackathons', to: '/hackathons' },
      { label: 'Team Workspace', to: '/teams' },
      { label: 'Host an Event', to: '/dashboard/hackathons' },
      { label: 'Judging Console', to: '/judge' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Platform Overview', href: '/#overview' },
      { label: 'Architecture Modules', href: '/#modules' },
      { label: 'System Status', href: '/#status' },
      { label: 'Notifications', to: '/notifications' },
    ],
  },
  {
    heading: 'Community',
    links: [
      { label: 'Create Account', to: '/register' },
      { label: 'Sign In', to: '/login' },
      { label: 'Profile Settings', to: '/profile' },
      { label: 'Admin Console', to: '/admin' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Status & Uptime', href: '/#status' },
      { label: 'Platform Rules', to: '/hackathons' },
      { label: 'Security Model', href: '/#modules' },
      { label: 'Support Desk', href: '/#status' },
    ],
  },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Footer() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_RE.test(trimmed)) {
      setError('Enter a valid email address.');
      setSubscribed(false);
      return;
    }
    setError('');
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="relative overflow-hidden border-t border-hairline bg-background">
      <GridBackdrop direction="up" />

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand + Newsletter */}
          <div className="flex flex-col gap-5 lg:col-span-4">
            <Link to="/" className="w-fit rounded-lg focus-visible:outline-none">
              <DevArenaLogo />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              The precision operating system for competitive hackathons — from team formation to weighted judging and live leaderboards.
            </p>

            <form onSubmit={handleSubmit} noValidate className="flex max-w-sm flex-col gap-2">
              <label
                htmlFor="footer-newsletter"
                className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground"
              >
                Arena Dispatches
              </label>
              <div className="flex items-start gap-2">
                <Input
                  id="footer-newsletter"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) setError('');
                    if (subscribed) setSubscribed(false);
                  }}
                  placeholder="you@domain.com"
                  error={error}
                  autoComplete="email"
                  aria-label="Email address for event updates"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="icon"
                  className="h-11 w-11 shrink-0"
                  aria-label="Subscribe to event updates"
                >
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Button>
              </div>
              {subscribed && (
                <p
                  role="status"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-success"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                  Saved locally for this preview session.
                </p>
              )}
            </form>
          </div>

          {/* 4 Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.heading} className="flex flex-col gap-3">
                <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-foreground">
                  {column.heading}
                </h2>
                <ul className="flex flex-col gap-2.5">
                  {column.links.map((link) => (
                    <li key={`${column.heading}-${link.label}`}>
                      {link.to ? (
                        <Link
                          to={link.to}
                          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          href={link.href}
                          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom row */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-hairline pt-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span>© {new Date().getFullYear()} DevArena. All rights reserved.</span>
            <a
              href="/#status"
              className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface-inset px-2.5 py-1 font-mono text-[11px] text-foreground-secondary transition-colors hover:border-border-strong hover:text-foreground"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-success-solid" aria-hidden="true" />
              All systems operational
            </a>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/#overview"
              aria-label="DevArena website overview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:border-hairline hover:bg-secondary hover:text-foreground"
            >
              <Globe className="h-4 w-4" strokeWidth={1.75} />
            </a>
            <a
              href="https://github.com/ROhitg-upta/-DevArena"
              target="_blank"
              rel="noreferrer"
              aria-label="DevArena source repository on GitHub"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:border-hairline hover:bg-secondary hover:text-foreground"
            >
              <Code2 className="h-4 w-4" strokeWidth={1.75} />
            </a>
            <a
              href="/#status"
              aria-label="Platform status and support"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:border-hairline hover:bg-secondary hover:text-foreground"
            >
              <Mail className="h-4 w-4" strokeWidth={1.75} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
