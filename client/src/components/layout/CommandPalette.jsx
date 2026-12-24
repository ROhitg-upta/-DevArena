import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  Bell,
  ClipboardCheck,
  Compass,
  FolderGit2,
  Home,
  LayoutDashboard,
  Moon,
  Plus,
  Settings2,
  Shield,
  Sparkles,
  Sun,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import { listHackathonsApi } from '@/api/hackathon.api';
import { getMyTeamsApi } from '@/api/team.api';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/context/ThemeContext';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command';

const RECENT_KEY = 'devarena-recent-commands';
const MAX_RECENTS = 4;

const readRecents = () => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RECENTS) : [];
  } catch {
    return [];
  }
};

const saveRecent = (entry) => {
  try {
    const existing = readRecents().filter((item) => item.id !== entry.id);
    const next = [entry, ...existing].slice(0, MAX_RECENTS);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage failures
  }
};

export function CommandPalette({ open, onOpenChange, returnFocusRef }) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { isDark, toggleTheme, reducedMotion, setReducedMotion } = useTheme();
  const [query, setQuery] = useState('');
  const [hackathons, setHackathons] = useState([]);
  const [teams, setTeams] = useState([]);
  const [recents, setRecents] = useState([]);
  const navigatedRef = useRef(false);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!open) {
      setQuery('');
      if (
        wasOpenRef.current &&
        !navigatedRef.current &&
        returnFocusRef?.current instanceof HTMLElement
      ) {
        const target = returnFocusRef.current;
        requestAnimationFrame(() => target.focus());
      }
      wasOpenRef.current = false;
      navigatedRef.current = false;
      return;
    }

    wasOpenRef.current = true;
    setRecents(readRecents());

    let active = true;
    listHackathonsApi({ status: 'published', limit: 6 })
      .then((res) => {
        if (!active) return;
        const list = res?.data?.hackathons || res?.data?.items || [];
        setHackathons(list);
      })
      .catch(() => {
        if (active) setHackathons([]);
      });

    if (isAuthenticated) {
      getMyTeamsApi()
        .then((res) => {
          if (!active) return;
          const list = res?.data?.teams || res?.data || [];
          setTeams(Array.isArray(list) ? list.slice(0, 5) : []);
        })
        .catch(() => {
          if (active) setTeams([]);
        });
    } else {
      setTeams([]);
    }

    return () => {
      active = false;
    };
  }, [open, isAuthenticated, returnFocusRef]);

  useEffect(() => {
    if (!open || !query.trim()) return undefined;
    let active = true;
    const timer = window.setTimeout(() => {
      listHackathonsApi({ status: 'published', search: query.trim(), limit: 6 })
        .then((res) => {
          if (!active) return;
          setHackathons(res?.data?.hackathons || res?.data?.items || []);
        })
        .catch(() => {
          // Keep last list on transient failure
        });
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open, query]);

  const runNavigation = useCallback(
    (entry) => {
      navigatedRef.current = true;
      saveRecent({ id: entry.id, label: entry.label, to: entry.to });
      onOpenChange(false);
      navigate(entry.to);
    },
    [navigate, onOpenChange]
  );

  const runAction = useCallback(
    (callback) => {
      onOpenChange(false);
      callback();
    },
    [onOpenChange]
  );

  const pageItems = useMemo(() => {
    const items = [
      { id: 'home', label: 'Overview', to: '/', icon: Home, shortcut: 'G H' },
      { id: 'hackathons', label: 'Explore Hackathons', to: '/hackathons', icon: Compass, shortcut: 'G E' },
    ];
    if (isAuthenticated) {
      items.push(
        { id: 'teams', label: 'My Team', to: '/teams', icon: Users, shortcut: 'G T' },
        { id: 'submissions-new', label: 'New Submission', to: '/submissions/new', icon: FolderGit2 },
        { id: 'notifications', label: 'Notifications', to: '/notifications', icon: Bell },
        { id: 'profile', label: 'Profile & Settings', to: '/profile', icon: Settings2, shortcut: 'G S' }
      );
      if (user?.role === 'organizer' || user?.role === 'admin') {
        items.push({
          id: 'organizer',
          label: 'Organizer Dashboard',
          to: '/dashboard/hackathons',
          icon: LayoutDashboard,
        });
      }
      if (user?.role === 'judge' || user?.role === 'admin') {
        items.push({ id: 'judge', label: 'Judging Queue', to: '/judge', icon: ClipboardCheck });
      }
      if (user?.role === 'admin') {
        items.push({ id: 'admin', label: 'Admin Console', to: '/admin', icon: Shield });
      }
    }
    return items;
  }, [isAuthenticated, user?.role]);

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="DevArena command palette">
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder="Search pages, hackathons, teams, or actions..."
      />
      <CommandList>
        <CommandEmpty>No matching pages, events, or actions found.</CommandEmpty>

        {recents.length > 0 && !query.trim() && (
          <>
            <CommandGroup heading="Recent">
              {recents.map((item) => (
                <CommandItem
                  key={`recent-${item.id}`}
                  value={`recent ${item.label}`}
                  onSelect={() => runNavigation(item)}
                >
                  <Activity strokeWidth={1.75} />
                  <span className="truncate">{item.label}</span>
                  <CommandShortcut>Recent</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        <CommandGroup heading="Pages">
          {pageItems.map((item) => {
            const Icon = item.icon;
            return (
              <CommandItem
                key={item.id}
                value={item.label}
                onSelect={() => runNavigation(item)}
              >
                <Icon strokeWidth={1.75} />
                <span>{item.label}</span>
                {item.shortcut && <CommandShortcut>{item.shortcut}</CommandShortcut>}
              </CommandItem>
            );
          })}
        </CommandGroup>

        {hackathons.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Hackathons">
              {hackathons.map((event) => {
                const id = event.id || event._id || event.slug;
                return (
                  <CommandItem
                    key={id}
                    value={`hackathon ${event.title} ${event.theme || ''}`}
                    onSelect={() =>
                      runNavigation({
                        id: `hack-${id}`,
                        label: event.title,
                        to: `/hackathons/${event.slug}`,
                      })
                    }
                  >
                    <Trophy strokeWidth={1.75} />
                    <span className="truncate">{event.title}</span>
                    {event.mode && (
                      <CommandShortcut className="capitalize">{event.mode}</CommandShortcut>
                    )}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </>
        )}

        {teams.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="My Teams">
              {teams.map((team) => {
                const id = team.id || team._id;
                return (
                  <CommandItem
                    key={id}
                    value={`team ${team.name}`}
                    onSelect={() =>
                      runNavigation({ id: `team-${id}`, label: team.name, to: '/teams' })
                    }
                  >
                    <Award strokeWidth={1.75} />
                    <span className="truncate">{team.name}</span>
                    <CommandShortcut>Team</CommandShortcut>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </>
        )}

        <CommandSeparator />
        <CommandGroup heading="Quick Actions">
          {(user?.role === 'organizer' || user?.role === 'admin') && (
            <CommandItem
              value="create hackathon host event"
              onSelect={() =>
                runNavigation({
                  id: 'create-hackathon',
                  label: 'Create Hackathon',
                  to: '/dashboard/hackathons/new',
                })
              }
            >
              <Plus strokeWidth={1.75} />
              <span>Create new hackathon</span>
            </CommandItem>
          )}
          <CommandItem
            value="join team invite code"
            onSelect={() =>
              runNavigation({
                id: 'join-team',
                label: 'Join Team',
                to: isAuthenticated ? '/teams' : '/login',
              })
            }
          >
            <UserPlus strokeWidth={1.75} />
            <span>Join a team with invite code</span>
          </CommandItem>
          <CommandItem value="toggle theme dark light mode" onSelect={() => runAction(toggleTheme)}>
            {isDark ? <Sun strokeWidth={1.75} /> : <Moon strokeWidth={1.75} />}
            <span>Switch to {isDark ? 'light' : 'dark'} theme</span>
          </CommandItem>
          <CommandItem
            value="toggle reduced motion accessibility animation"
            onSelect={() => runAction(() => setReducedMotion(!reducedMotion))}
          >
            <Sparkles strokeWidth={1.75} />
            <span>{reducedMotion ? 'Enable animations' : 'Reduce motion'}</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>

      <div className="flex items-center justify-between border-t border-hairline bg-surface-inset/70 px-4 py-2.5 font-mono text-[11px] text-muted-foreground">
        <div className="flex items-center gap-3">
          <span>↑↓ Navigate</span>
          <span>↵ Open</span>
        </div>
        <span>ESC Close</span>
      </div>
    </CommandDialog>
  );
}
