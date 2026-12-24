import { Fragment, Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, LogOut, Menu, Search, User } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Sidebar } from './Sidebar';
import { SkipToContent } from './SkipToContent';
import { ThemeToggle } from './ThemeToggle';
import { PageTransition } from './PageTransition';
import { ConnectionStatus } from './ConnectionStatus';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { IconButton } from '@/components/ui/icon-button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const CommandPalette = lazy(() =>
  import('./CommandPalette').then((module) => ({ default: module.CommandPalette }))
);

const COLLAPSE_KEY = 'devarena-sidebar-collapsed';

const readCollapsed = () => {
  try {
    return window.localStorage.getItem(COLLAPSE_KEY) === 'true';
  } catch {
    return false;
  }
};

const SEGMENT_LABELS = {
  dashboard: 'Dashboard',
  hackathons: 'Hackathons',
  teams: 'My Team',
  submissions: 'Submissions',
  new: 'New',
  edit: 'Edit',
  rubric: 'Rubric',
  judges: 'Judges',
  results: 'Results',
  analytics: 'Analytics',
  judge: 'Judging',
  admin: 'Admin Console',
  profile: 'Settings',
  notifications: 'Notifications',
};

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'DA';

const buildBreadcrumbs = (pathname) => {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) return [{ label: 'Overview', to: '/' }];
  return segments.map((seg, idx) => {
    const label = SEGMENT_LABELS[seg] || (seg.length > 16 ? 'Details' : seg.replace(/-/g, ' '));
    const to = `/${segments.slice(0, idx + 1).join('/')}`;
    return { label, to };
  });
};

export function DashboardShell() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteMounted, setPaletteMounted] = useState(false);
  const triggerRef = useRef(null);

  const toggleCollapse = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(COLLAPSE_KEY, next ? 'true' : 'false');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const openPalette = useCallback(() => {
    triggerRef.current = document.activeElement;
    setPaletteMounted(true);
    setPaletteOpen(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (!paletteOpen) {
          openPalette();
        } else {
          setPaletteOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [paletteOpen, openPalette]);

  const crumbs = useMemo(() => buildBreadcrumbs(location.pathname), [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <SkipToContent />

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="glass-nav sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <IconButton
              variant="ghost"
              size="md"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar navigation"
            >
              <Menu strokeWidth={1.75} />
            </IconButton>

            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground"
            >
              {crumbs.map((crumb, index) => {
                const isLast = index === crumbs.length - 1;
                return (
                  <Fragment key={`${crumb.to}-${index}`}>
                    {index > 0 && (
                      <ChevronRight
                        className="h-3.5 w-3.5 shrink-0 opacity-60"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                    {isLast ? (
                      <span className="truncate font-medium capitalize text-foreground">
                        {crumb.label}
                      </span>
                    ) : (
                      <Link
                        to={crumb.to}
                        className="hidden truncate capitalize transition-colors hover:text-foreground sm:inline"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </Fragment>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={openPalette}
              aria-label="Open global search and command palette"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-hairline bg-[var(--glass-chip-bg)] px-2.5 text-xs text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground sm:min-w-[180px] sm:justify-between cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="hidden sm:inline">Search workspace...</span>
              </span>
              <kbd className="hidden rounded border border-hairline bg-card px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground sm:inline-block">
                ⌘K
              </kbd>
            </button>

            <ConnectionStatus compact className="hidden md:inline-flex" />
            <NotificationBell />
            <ThemeToggle />

            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Open account menu"
                    className="flex h-10 w-10 items-center justify-center rounded-full transition-opacity hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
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
                <DropdownMenuContent className="w-56">
                  <DropdownMenuLabel className="flex flex-col gap-1 py-2 font-normal">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {user.name}
                      </span>
                      <Badge variant="ember" size="sm" className="capitalize">
                        {user.role}
                      </Badge>
                    </div>
                    <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/profile">
                      <User strokeWidth={1.75} />
                      Profile & Settings
                    </Link>
                  </DropdownMenuItem>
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
            )}
          </div>
        </header>

        <main id="main-content" className="flex-1 outline-none" tabIndex={-1}>
          <PageTransition routeKey={location.pathname}>
            <Outlet />
          </PageTransition>
        </main>
      </div>

      {paletteMounted && (
        <Suspense fallback={null}>
          <CommandPalette
            open={paletteOpen}
            onOpenChange={setPaletteOpen}
            returnFocusRef={triggerRef}
          />
        </Suspense>
      )}
    </div>
  );
}
