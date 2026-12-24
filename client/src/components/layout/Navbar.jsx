import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Radio,
  Search,
  Shield,
  User,
  Users,
  X,
} from 'lucide-react';
import { listHackathonsApi } from '@/api/hackathon.api';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { MOTION_EASE, MOTION_SPRING, staggerContainer, staggerItem } from '@/lib/motion';
import { DevArenaLogo } from '@/components/brand/DevArenaLogo';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { ConnectionStatus } from '@/components/layout/ConnectionStatus';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'DA';

const getDashboardHome = (role) => {
  if (role === 'admin') return '/admin';
  if (role === 'organizer') return '/dashboard/hackathons';
  if (role === 'judge') return '/judge';
  return '/teams';
};

const getLiveEvent = (items = []) => {
  const now = Date.now();
  return (
    items.find((item) => {
      const start = item.startDate ? new Date(item.startDate).getTime() : 0;
      const end = item.endDate ? new Date(item.endDate).getTime() : 0;
      return start > 0 && end > 0 && now >= start && now <= end;
    }) || null
  );
};

export function Navbar({ onOpenCommand }) {
  const { user, isAuthenticated, isInitializing, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [liveEvent, setLiveEvent] = useState(null);
  const [leaderboardEventId, setLeaderboardEventId] = useState(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let active = true;
    listHackathonsApi({ status: 'published', limit: 6, sort: 'startDate' })
      .then((res) => {
        if (!active) return;
        const list = res?.data?.hackathons || res?.data?.items || [];
        const live = getLiveEvent(list);
        if (live) {
          setLiveEvent(live);
          const id = live.id || live._id;
          try {
            if (window.sessionStorage.getItem(`devarena-dismiss-strip-${id}`) === '1') {
              setBannerDismissed(true);
            }
          } catch {
            // Ignore storage errors
          }
        }
        const first = live || list[0];
        if (first) {
          setLeaderboardEventId(first.id || first._id || null);
        }
      })
      .catch(() => {
        // Silent in navbar — public nav must remain usable offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const navItems = useMemo(
    () => [
      {
        label: 'Hackathons',
        to: '/hackathons',
        isActive:
          location.pathname === '/hackathons' ||
          (location.pathname.startsWith('/hackathons/') &&
            !location.pathname.endsWith('/leaderboard')),
      },
      {
        label: 'Leaderboard',
        to: leaderboardEventId ? `/hackathons/${leaderboardEventId}/leaderboard` : '/hackathons',
        isActive: location.pathname.endsWith('/leaderboard'),
      },
      {
        label: 'About',
        href: '/#overview',
        isActive: location.pathname === '/' && location.hash === '#overview',
      },
      {
        label: 'Docs',
        href: '/#modules',
        isActive: location.pathname === '/' && location.hash === '#modules',
      },
    ],
    [location.pathname, location.hash, leaderboardEventId]
  );

  const handleDismissStrip = () => {
    setBannerDismissed(true);
    const id = liveEvent?.id || liveEvent?._id;
    if (id) {
      try {
        window.sessionStorage.setItem(`devarena-dismiss-strip-${id}`, '1');
      } catch {
        // Ignore storage errors
      }
    }
  };

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const showAnnouncementStrip = Boolean(liveEvent && !bannerDismissed);

  return (
    <div className="sticky top-0 z-50 w-full">
      {showAnnouncementStrip && (
        <div className="relative flex h-9 items-center justify-center gap-2 border-b border-ember-500/25 bg-accent px-10 text-xs text-accent-foreground">
          <Radio className="h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
          <Link
            to={`/hackathons/${liveEvent.slug}`}
            className="inline-flex min-w-0 items-center gap-1.5 font-medium hover:underline"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-primary">
              Live
            </span>
            <span className="truncate">{liveEvent.title}</span>
            <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={2} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleDismissStrip}
            aria-label="Dismiss live event announcement"
            className="absolute right-2 inline-flex h-7 w-7 items-center justify-center rounded-md text-accent-foreground/80 transition-colors hover:bg-ember-500/15 hover:text-accent-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      )}

      <header
        className={cn(
          'glass-nav w-full transition-[background-color,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
          scrolled && 'glass-nav-scrolled'
        )}
      >
        <div
          className={cn(
            'mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8',
            scrolled ? 'h-16' : 'h-[72px]'
          )}
        >
          {/* Left: Brand */}
          <Link
            to="/"
            aria-label="DevArena home"
            className="flex shrink-0 items-center rounded-lg focus-visible:outline-none"
          >
            <DevArenaLogo />
          </Link>

          {/* Center: Public links */}
          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Primary navigation"
          >
            {navItems.map((item) => {
              const linkClass = cn(
                'relative inline-flex h-9 items-center px-3.5 text-sm font-medium transition-colors rounded-lg',
                item.isActive
                  ? 'text-foreground'
                  : 'text-foreground-secondary hover:text-foreground'
              );
              const underline = item.isActive && (
                <motion.span
                  layoutId="public-nav-active"
                  transition={MOTION_SPRING.snappy}
                  className="absolute right-3 bottom-0.5 left-3 h-[2px] rounded-full bg-primary"
                  aria-hidden="true"
                />
              );

              return item.to ? (
                <Link key={item.label} to={item.to} className={linkClass}>
                  <span>{item.label}</span>
                  {underline}
                </Link>
              ) : (
                <a key={item.label} href={item.href} className={linkClass}>
                  <span>{item.label}</span>
                  {underline}
                </a>
              );
            })}
          </nav>

          {/* Right: Utilities & Auth */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {onOpenCommand && (
              <button
                type="button"
                onClick={onOpenCommand}
                aria-label="Open command palette"
                className="hidden h-9 items-center gap-2 rounded-lg border border-hairline bg-[var(--glass-chip-bg)] px-2.5 text-xs text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground lg:inline-flex cursor-pointer"
              >
                <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Search</span>
                <kbd className="rounded border border-hairline bg-card px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground">
                  ⌘K
                </kbd>
              </button>
            )}

            <ThemeToggle />

            {!isInitializing && isAuthenticated && user ? (
              <>
                <ConnectionStatus compact className="hidden sm:inline-flex" />
                <NotificationBell />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex h-10 w-10 items-center justify-center rounded-full transition-opacity hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      aria-label="Open account menu"
                    >
                      <Avatar
                        src={user.avatar?.url}
                        alt={user.name}
                        seed={user.id || user._id || user.name}
                        fallback={getInitials(user.name)}
                        className="h-8 w-8"
                      />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-60">
                    <DropdownMenuLabel className="flex flex-col gap-1 py-2 font-normal">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-foreground">
                          {user.name}
                        </span>
                        <Badge variant="ember" size="sm" className="capitalize">
                          {user.role}
                        </Badge>
                      </div>
                      <span className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </span>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to={getDashboardHome(user.role)}>
                        <LayoutDashboard strokeWidth={1.75} />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/profile">
                        <User strokeWidth={1.75} />
                        Profile Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/teams">
                        <Users strokeWidth={1.75} />
                        My Teams
                      </Link>
                    </DropdownMenuItem>
                    {(user.role === 'judge' || user.role === 'admin') && (
                      <DropdownMenuItem asChild>
                        <Link to="/judge">
                          <ClipboardCheck strokeWidth={1.75} />
                          Judging Queue
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {user.role === 'admin' && (
                      <DropdownMenuItem asChild>
                        <Link to="/admin">
                          <Shield strokeWidth={1.75} />
                          Admin Console
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={handleLogout}
                      className="text-destructive focus:bg-destructive-surface focus:text-destructive [&_svg]:text-destructive"
                    >
                      <LogOut strokeWidth={1.75} />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              !isInitializing && (
                <div className="hidden items-center gap-2 md:flex">
                  <Button variant="ghost" size="sm" asChild>
                    <Link to="/login">Sign in</Link>
                  </Button>
                  <Button variant="primary" size="sm" asChild>
                    <Link to="/register">Get started</Link>
                  </Button>
                </div>
              )
            )}

            {/* Mobile full-screen glass sheet trigger */}
            <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
              <DialogPrimitive.Trigger asChild>
                <IconButton
                  variant="ghost"
                  size="md"
                  className="h-11 w-11 md:hidden"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-5 w-5" strokeWidth={1.75} />
                </IconButton>
              </DialogPrimitive.Trigger>
              <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-[6px] animate-modal-backdrop" />
                <DialogPrimitive.Content
                  aria-describedby={undefined}
                  className="glass-panel fixed inset-0 z-[75] flex flex-col justify-between rounded-none border-0 p-6 outline-none"
                >
                  <DialogPrimitive.Title className="sr-only">
                    Navigation menu
                  </DialogPrimitive.Title>

                  <div className="flex items-center justify-between">
                    <Link
                      to="/"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg focus-visible:outline-none"
                    >
                      <DevArenaLogo />
                    </Link>
                    <DialogPrimitive.Close asChild>
                      <IconButton
                        variant="secondary"
                        size="lg"
                        aria-label="Close navigation menu"
                      >
                        <X className="h-5 w-5" strokeWidth={1.75} />
                      </IconButton>
                    </DialogPrimitive.Close>
                  </div>

                  <motion.nav
                    aria-label="Mobile navigation"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="my-auto flex flex-col gap-2 py-8"
                  >
                    {navItems.map((item) => (
                      <motion.div key={item.label} variants={staggerItem}>
                        {item.to ? (
                          <Link
                            to={item.to}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                              'flex min-h-[56px] items-center justify-between rounded-xl border border-transparent px-4 font-display text-2xl font-semibold tracking-[-0.03em] transition-colors',
                              item.isActive
                                ? 'border-ember-500/30 bg-accent text-primary'
                                : 'text-foreground hover:bg-secondary'
                            )}
                          >
                            <span>{item.label}</span>
                            <ArrowRight className="h-5 w-5 opacity-60" strokeWidth={1.75} />
                          </Link>
                        ) : (
                          <a
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className="flex min-h-[56px] items-center justify-between rounded-xl border border-transparent px-4 font-display text-2xl font-semibold tracking-[-0.03em] text-foreground transition-colors hover:bg-secondary"
                          >
                            <span>{item.label}</span>
                            <ArrowRight className="h-5 w-5 opacity-60" strokeWidth={1.75} />
                          </a>
                        )}
                      </motion.div>
                    ))}

                    {onOpenCommand && (
                      <motion.div variants={staggerItem} className="pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setMobileOpen(false);
                            onOpenCommand();
                          }}
                          className="flex h-12 w-full items-center gap-3 rounded-xl border border-hairline bg-surface-inset px-4 text-sm text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground cursor-pointer"
                        >
                          <Search className="h-4 w-4" strokeWidth={1.75} />
                          <span>Search commands & events...</span>
                        </button>
                      </motion.div>
                    )}
                  </motion.nav>

                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, ease: MOTION_EASE.standard, delay: 0.14 }}
                    className="flex flex-col gap-2.5 border-t border-hairline pt-5 pb-[env(safe-area-inset-bottom)]"
                  >
                    {!isInitializing && isAuthenticated && user ? (
                      <>
                        <Button variant="primary" size="lg" className="w-full" asChild>
                          <Link
                            to={getDashboardHome(user.role)}
                            onClick={() => setMobileOpen(false)}
                          >
                            Open Dashboard
                          </Link>
                        </Button>
                        <Button
                          variant="secondary"
                          size="lg"
                          className="w-full"
                          onClick={handleLogout}
                        >
                          Log out
                        </Button>
                      </>
                    ) : (
                      !isInitializing && (
                        <>
                          <Button variant="primary" size="lg" className="w-full" asChild>
                            <Link to="/register" onClick={() => setMobileOpen(false)}>
                              Get started
                            </Link>
                          </Button>
                          <Button variant="secondary" size="lg" className="w-full" asChild>
                            <Link to="/login" onClick={() => setMobileOpen(false)}>
                              Sign in
                            </Link>
                          </Button>
                        </>
                      )
                    )}
                  </motion.div>
                </DialogPrimitive.Content>
              </DialogPrimitive.Portal>
            </DialogPrimitive.Root>
          </div>
        </div>
      </header>
    </div>
  );
}
