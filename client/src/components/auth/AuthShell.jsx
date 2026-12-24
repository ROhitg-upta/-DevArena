import { Link } from 'react-router-dom';
import { Award, ShieldCheck, Users } from 'lucide-react';
import { DevArenaLogo } from '@/components/brand/DevArenaLogo';
import { GridBackdrop } from '@/components/ui/grid-backdrop';

const PROOFS = [
  { icon: Users, label: 'Atomic team formation', desc: '6-char invite codes with race-safe capacity checks.' },
  { icon: Award, label: 'Weighted rubric judging', desc: 'Conflict-free scoring and live tie-break rankings.' },
  { icon: ShieldCheck, label: 'Hardened auth & RBAC', desc: 'Rotating httpOnly refresh cookies with reuse detection.' },
];

export function AuthShell({
  overline = 'DEVARENA',
  headline = 'Build, ship, and judge in one warm workspace.',
  subcopy = 'Everything your team needs to run high-signal hackathons from kickoff to final leaderboard.',
  children,
}) {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-4.5rem)] max-w-[1280px] grid-cols-1 gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8">
      {/* Left Brand Panel (compact header on mobile) */}
      <div className="relative overflow-hidden rounded-[28px] border border-hairline bg-surface-inset p-6 sm:p-8 lg:col-span-6 lg:flex lg:min-h-[600px] lg:flex-col lg:justify-between lg:p-12">
        <GridBackdrop />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link to="/" aria-label="DevArena home" className="rounded-lg focus-visible:outline-none">
            <DevArenaLogo size={26} />
          </Link>
          <span className="hidden rounded-full border border-hairline bg-card/80 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground sm:inline-flex">
            Hackathon OS
          </span>
        </div>

        <div className="relative z-10 mt-6 space-y-4 lg:mt-0">
          <p className="font-overline text-primary">{overline}</p>
          <h1 className="font-display text-[clamp(1.75rem,3.6vw,3rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-foreground">
            {headline}
          </h1>
          <p className="hidden max-w-md text-base leading-relaxed text-muted-foreground sm:block">
            {subcopy}
          </p>
        </div>

        <ul className="relative z-10 hidden space-y-4 border-t border-hairline pt-6 lg:block">
          {PROOFS.map(({ icon: Icon, label, desc }) => (
            <li key={label} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-card text-primary shadow-[var(--elev-xs)]">
                <Icon className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">{label}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">{desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Right Form Card */}
      <div className="lg:col-span-6 lg:px-4">
        <div className="mx-auto w-full max-w-md rounded-[28px] border border-hairline bg-card p-6 shadow-[var(--elev-md)] sm:p-9">
          {children}
        </div>
      </div>
    </div>
  );
}
