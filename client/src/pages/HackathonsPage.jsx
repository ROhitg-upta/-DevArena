import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Compass, Plus, RefreshCw, Search, SlidersHorizontal, X } from 'lucide-react';
import { listHackathonsApi } from '@/api/hackathon.api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { HackathonCard } from '@/components/hackathons/HackathonCard';
import { HackathonCardSkeleton } from '@/components/hackathons/HackathonCardSkeleton';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { Pagination } from '@/components/hackathons/Pagination';

const CATEGORY_CHIPS = [
  { label: 'All', value: '' },
  { label: 'AI', value: 'AI' },
  { label: 'Web3', value: 'Web3' },
  { label: 'Open Source', value: 'Open Source' },
  { label: 'Design', value: 'Design' },
  { label: 'Beginner Friendly', value: 'Beginner' },
];

const BOOKMARK_KEY = 'devarena-bookmarked-hackathons';

const readBookmarks = () => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(BOOKMARK_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function HackathonsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const canCreate = user && (user.role === 'organizer' || user.role === 'admin');

  const [searchInput, setSearchInput] = useState('');
  const [selectedChip, setSelectedChip] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState(readBookmarks);

  const [filters, setFilters] = useState({
    search: '',
    mode: '',
    status: '',
    timeframe: '',
    sort: 'newest',
    page: 1,
    limit: 9,
  });

  const [state, setState] = useState({
    loading: true,
    hackathons: [],
    pagination: null,
    error: '',
  });

  useEffect(() => {
    const combined = (searchInput.trim() || selectedChip).trim();
    const timer = setTimeout(() => {
      setFilters((prev) =>
        prev.search === combined ? prev : { ...prev, search: combined, page: 1 }
      );
    }, 260);
    return () => clearTimeout(timer);
  }, [searchInput, selectedChip]);

  const loadHackathons = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const response = await listHackathonsApi(filters);
      setState({
        loading: false,
        hackathons: response.data?.hackathons || [],
        pagination: response.data?.pagination || null,
        error: '',
      });
    } catch (err) {
      setState({
        loading: false,
        hackathons: [],
        pagination: null,
        error: err.message || 'Failed to load hackathons.',
      });
    }
  }, [filters]);

  useEffect(() => {
    loadHackathons();
  }, [loadHackathons]);

  const toggleBookmark = (hackathon) => {
    const id = hackathon.id || hackathon._id || hackathon.slug;
    setBookmarks((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      toast.info(
        exists ? `Removed ${hackathon.title} from bookmarks.` : `Saved ${hackathon.title} to bookmarks.`
      );
      return next;
    });
  };

  const updateFilter = (key, value) => {
    const normalized = value === '__all__' ? '' : value;
    setFilters((prev) => ({ ...prev, [key]: normalized, page: 1 }));
  };

  const resetFilters = () => {
    setSearchInput('');
    setSelectedChip('');
    setFilters({
      search: '',
      mode: '',
      status: '',
      timeframe: '',
      sort: 'newest',
      page: 1,
      limit: 9,
    });
  };

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.mode ||
      filters.status ||
      filters.timeframe ||
      filters.sort !== 'newest' ||
      selectedChip
  );

  const activeFilterCount = [filters.mode, filters.status, filters.timeframe].filter(Boolean).length;

  const { featured, rest } = useMemo(() => {
    const showFeatured =
      filters.page === 1 && !filters.search && !filters.mode && !filters.status && !filters.timeframe;
    if (showFeatured && state.hackathons.length >= 2) {
      return {
        featured: state.hackathons.slice(0, 2),
        rest: state.hackathons.slice(2),
      };
    }
    return { featured: [], rest: state.hackathons };
  }, [state.hackathons, filters.page, filters.search, filters.mode, filters.status, filters.timeframe]);

  return (
    <div className="mx-auto max-w-[1280px] space-y-10 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Page Header */}
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="space-y-3">
          <p className="font-overline text-primary">DISCOVER</p>
          <h1 className="font-display text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-foreground">
            Find your next build.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-[17px]">
            Explore live, upcoming, and completed hackathons hosted across DevArena.
          </p>
        </div>

        {canCreate && (
          <Button size="lg" asChild className="w-full sm:w-auto">
            <Link to="/dashboard/hackathons/new">
              <Plus className="h-4 w-4" strokeWidth={2} />
              Host a Hackathon
            </Link>
          </Button>
        )}
      </header>

      {/* Sticky Search Bar & Filter Chips */}
      <section aria-label="Search and filter hackathons" className="space-y-4">
        <div className="glass-nav sticky top-[68px] z-30 rounded-[20px] border border-hairline p-3 shadow-[var(--elev-sm)] sm:p-3.5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Input
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  if (e.target.value.trim()) setSelectedChip('');
                }}
                placeholder="Search by title, theme, or tag..."
                aria-label="Search hackathons"
                leftIcon={<Search strokeWidth={1.75} />}
                rightElement={
                  searchInput ? (
                    <button
                      type="button"
                      onClick={() => setSearchInput('')}
                      aria-label="Clear search"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : null
                }
              />
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={filtersOpen || activeFilterCount > 0 ? 'primary' : 'secondary'}
                onClick={() => setFiltersOpen((prev) => !prev)}
                aria-expanded={filtersOpen}
                className="flex-1 sm:flex-none"
              >
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} />
                <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              </Button>

              <div className="w-[152px] shrink-0">
                <Select
                  value={filters.sort}
                  onValueChange={(value) => updateFilter('sort', value)}
                >
                  <SelectTrigger aria-label="Sort hackathons" className="rounded-full bg-card">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="startDate">Soonest</SelectItem>
                    <SelectItem value="prizePool">Top Prize</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {filtersOpen && (
            <div className="mt-3 grid grid-cols-1 gap-3 border-t border-hairline pt-3 sm:grid-cols-3">
              <Select
                value={filters.mode || '__all__'}
                onValueChange={(value) => updateFilter('mode', value)}
              >
                <SelectTrigger aria-label="Filter by mode">
                  <SelectValue placeholder="All modes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">All modes</SelectItem>
                  <SelectItem value="online">Online</SelectItem>
                  <SelectItem value="offline">In-person</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.timeframe || '__all__'}
                onValueChange={(value) => updateFilter('timeframe', value)}
              >
                <SelectTrigger aria-label="Filter by timeframe">
                  <SelectValue placeholder="Any timeframe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Any timeframe</SelectItem>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="live">Live now</SelectItem>
                  <SelectItem value="past">Past</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.status || '__all__'}
                onValueChange={(value) => updateFilter('status', value)}
              >
                <SelectTrigger aria-label="Filter by status">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">All statuses</SelectItem>
                  <SelectItem value="published">Open / Published</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_CHIPS.map((chip) => {
            const active = selectedChip === chip.value && !searchInput.trim();
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSelectedChip(chip.value);
                }}
                aria-pressed={active}
                className={cn(
                  'inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-[background-color,border-color,color,transform] active:scale-[0.98] cursor-pointer',
                  active
                    ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                    : 'border-hairline bg-card text-foreground-secondary hover:border-border-strong hover:text-foreground'
                )}
              >
                {chip.label}
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-primary transition-colors hover:bg-accent cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Content */}
      {state.loading ? (
        <div className="space-y-10" aria-busy="true" aria-label="Loading hackathons">
          <HackathonCardSkeleton count={2} featured />
          <HackathonCardSkeleton count={6} />
        </div>
      ) : state.error ? (
        <EmptyState
          icon={AlertCircle}
          title="Could not load hackathons"
          description={state.error}
          action={
            <Button variant="secondary" onClick={loadHackathons}>
              <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
              Try again
            </Button>
          }
        />
      ) : state.hackathons.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No hackathons match these filters"
          description={
            hasActiveFilters
              ? 'Try clearing a filter chip or broadening your search query.'
              : 'No published hackathons are live right now. Check back shortly.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="primary" onClick={resetFilters}>
                Clear filters
              </Button>
            ) : canCreate ? (
              <Button variant="primary" asChild>
                <Link to="/dashboard/hackathons/new">Create the first hackathon</Link>
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="space-y-12">
          {featured.length > 0 && (
            <section aria-labelledby="featured-heading" className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="featured-heading"
                  className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground"
                >
                  Featured Arenas
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {featured.map((hackathon) => {
                  const id = hackathon.id || hackathon._id || hackathon.slug;
                  return (
                    <HackathonCard
                      key={id}
                      hackathon={hackathon}
                      featured
                      bookmarked={bookmarks.includes(id)}
                      onToggleBookmark={toggleBookmark}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {rest.length > 0 && (
            <section aria-labelledby="all-events-heading" className="space-y-5">
              {featured.length > 0 && (
                <h2
                  id="all-events-heading"
                  className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground"
                >
                  All Hackathons
                </h2>
              )}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((hackathon) => {
                  const id = hackathon.id || hackathon._id || hackathon.slug;
                  return (
                    <HackathonCard
                      key={id}
                      hackathon={hackathon}
                      bookmarked={bookmarks.includes(id)}
                      onToggleBookmark={toggleBookmark}
                    />
                  );
                })}
              </div>
            </section>
          )}

          <Pagination
            pagination={state.pagination}
            onPageChange={(page) => {
              setFilters((prev) => ({ ...prev, page }));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>
      )}
    </div>
  );
}
