import { useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  ClipboardCheck,
  Compass,
  FolderGit2,
  Home,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings2,
  Shield,
  Users,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { DevArenaLogo } from '@/components/brand/DevArenaLogo';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { IconButton } from '@/components/ui/icon-button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'DA';

function SidebarLink({ item, collapsed, active, onNavigate }) {
  const Icon = item.icon;
  const link = (
    <Link
      to={item.to}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
        collapsed && 'justify-center px-0',
        active
          ? 'border border-ember-500/25 bg-accent text-primary'
          : 'border border-transparent text-foreground-secondary hover:bg-secondary hover:text-foreground'
      )}
    >
      <Icon
        className={cn('h-4 w-4 shrink-0', active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')}
        strokeWidth={1.75}
      />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );

  if (!collapsed) return link;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  );
}

function SidebarContent({ collapsed = false, onToggleCollapse, onNavigate }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const sections = useMemo(() => {
    const base = [
      {
        label: 'Workspace',
        items: [
          {
            label: 'Overview',
            to: '/',
            icon: Home,
            match: (path) => path === '/',
          },
          {
            label: 'Hackathons',
            to: '/hackathons',
            icon: Compass,
            match: (path) => path === '/hackathons' || path.startsWith('/hackathons/'),
          },
          {
            label: 'My Team',
            to: '/teams',
            icon: Users,
            match: (path) => path.startsWith('/teams'),
          },
          {
            label: 'Submissions',
            to: '/submissions/new',
            icon: FolderGit2,
            match: (path) => path.startsWith('/submissions'),
          },
          {
            label: 'Leaderboard',
            to: '/hackathons',
            icon: Award,
            match: (path) => path.endsWith('/leaderboard'),
          },
          {
            label: 'Settings',
            to: '/profile',
            icon: Settings2,
            match: (path) => path.startsWith('/profile') || path.startsWith('/notifications'),
          },
        ],
      },
    ];

    const roleItems = [];
    if (user?.role === 'organizer' || user?.role === 'admin') {
      roleItems.push(
        {
          label: 'My Hackathons',
          to: '/dashboard/hackathons',
          icon: LayoutDashboard,
          match: (path) =>
            path === '/dashboard/hackathons' ||
            (path.startsWith('/dashboard/hackathons/') && !path.endsWith('/new')),
        },
        {
          label: 'Create Event',
          to: '/dashboard/hackathons/new',
          icon: Plus,
          match: (path) => path === '/dashboard/hackathons/new',
        }
      );
    }
    if (user?.role === 'judge' || user?.role === 'admin') {
      roleItems.push({
        label: 'Judging Queue',
        to: '/judge',
        icon: ClipboardCheck,
        match: (path) => path.startsWith('/judge'),
      });
    }
    if (user?.role === 'admin') {
      roleItems.push({
        label: 'Admin Console',
        to: '/admin',
        icon: Shield,
        match: (path) => path.startsWith('/admin'),
      });
    }

    if (roleItems.length > 0) {
      base.push({ label: 'Role Tools', items: roleItems });
    }

    return base;
  }, [user?.role]);

  const handleLogout = async () => {
    await logout();
    onNavigate?.();
    navigate('/login');
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-hairline',
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        )}
      >
        <Link to="/" onClick={onNavigate} aria-label="DevArena home" className="rounded-lg">
          <DevArenaLogo variant={collapsed ? 'mark' : 'lockup'} size={26} />
        </Link>
        {onToggleCollapse && !collapsed && (
          <IconButton
            variant="ghost"
            size="sm"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose strokeWidth={1.75} />
          </IconButton>
        )}
      </div>

      {onToggleCollapse && collapsed && (
        <div className="flex justify-center pt-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton
                variant="ghost"
                size="sm"
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
              >
                <PanelLeftOpen strokeWidth={1.75} />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent side="right">Expand sidebar</TooltipContent>
          </Tooltip>
        </div>
      )}

      {/* Navigation */}
      <nav
        aria-label="Dashboard navigation"
        className={cn('flex-1 space-y-6 overflow-y-auto py-5', collapsed ? 'px-2' : 'px-3')}
      >
        {sections.map((section) => (
          <div key={section.label} className="space-y-1">
            {!collapsed && (
              <p className="mb-2 px-3 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {section.label}
              </p>
            )}
            {section.items.map((item) => (
              <SidebarLink
                key={`${section.label}-${item.label}`}
                item={item}
                collapsed={collapsed}
                active={item.match(location.pathname)}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ))}
      </nav>

      {/* Bottom User Card */}
      {user && (
        <div
          className={cn(
            'shrink-0 border-t border-hairline',
            collapsed ? 'flex flex-col items-center gap-2 p-2' : 'p-3'
          )}
        >
          {collapsed ? (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link to="/profile" onClick={onNavigate} aria-label={user.name}>
                    <Avatar
                      src={user.avatar?.url}
                      alt={user.name}
                      seed={user.id || user._id || user.name}
                      fallback={getInitials(user.name)}
                      className="h-9 w-9"
                    />
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {user.name} · {user.role}
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <IconButton
                    variant="danger"
                    size="sm"
                    onClick={handleLogout}
                    aria-label="Log out"
                  >
                    <LogOut strokeWidth={1.75} />
                  </IconButton>
                </TooltipTrigger>
                <TooltipContent side="right">Log out</TooltipContent>
              </Tooltip>
            </>
          ) : (
            <div className="flex items-center gap-3 rounded-xl border border-hairline bg-surface-inset/70 p-2.5">
              <Avatar
                src={user.avatar?.url}
                alt={user.name}
                seed={user.id || user._id || user.name}
                fallback={getInitials(user.name)}
                className="h-9 w-9"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
                <Badge variant="ember" size="sm" className="mt-0.5 capitalize">
                  {user.role}
                </Badge>
              </div>
              <Tooltip>
                <TooltipTrigger asChild>
                  <IconButton
                    variant="danger"
                    size="sm"
                    onClick={handleLogout}
                    aria-label="Log out"
                  >
                    <LogOut strokeWidth={1.75} />
                  </IconButton>
                </TooltipTrigger>
                <TooltipContent side="top">Log out</TooltipContent>
              </Tooltip>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onMobileOpenChange }) {
  return (
    <>
      {/* Desktop glass panel rail */}
      <aside
        className={cn(
          'glass-panel sticky top-0 hidden h-screen shrink-0 rounded-none border-y-0 border-l-0 lg:block',
          collapsed ? 'w-16' : 'w-[240px]'
        )}
      >
        <SidebarContent collapsed={collapsed} onToggleCollapse={onToggleCollapse} />
      </aside>

      {/* Mobile / Tablet drawer */}
      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent side="left" glass showClose={false} className="w-[260px] p-0">
          <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
          <SidebarContent onNavigate={() => onMobileOpenChange(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
