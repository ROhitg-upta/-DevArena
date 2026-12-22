import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Plus, RefreshCw, Search, Trophy, X } from 'lucide-react';
import { listHackathonsApi } from '@/api/hackathon.api';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { HackathonCard } from '@/components/hackathons/HackathonCard';
import { HackathonCardSkeleton } from '@/components/hackathons/HackathonCardSkeleton';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { Pagination } from '@/components/hackathons/Pagination';

const selectClass =
  'h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function HackathonsPage() {
  const { user } = useAuth();
  const canCreate = user && (user.role === 'organizer' || user.role === 'admin');

  const [searchInput, setSearchInput] = useState('');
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
    const timer = setTimeout(() => {
      setFilters((prev) =>
        prev.search === searchInput.trim()
          ? prev
          : { ...prev, search: searchInput.trim(), page: 1 }
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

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

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const resetFilters = () => {
    setSearchInput('');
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
    filters.search || filters.mode || filters.status || filters.timeframe || filters.sort !== 'newest'
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">Explore Hackathons</h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Discover upcoming, live, and completed builder events across DevArena.
          </p>
        </div>

        {canCreate && (
          <Button asChild>
            <Link to="/dashboard/hackathons/new">
              <Plus className="h-4 w-4" />
              Host a Hackathon
            </Link>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative sm:col-span-2 lg:col-span-2">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by title, theme, or tag..."
            className="pl-9 pr-8"
            aria-label="Search hackathons"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Clear search"
              className="absolute inset-y-0 right-0 flex w-8 items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <select
          aria-label="Filter by mode"
          className={selectClass}
          value={filters.mode}
          onChange={(e) => updateFilter('mode', e.target.value)}
        >
          <option value="">All modes</option>
          <option value="online">Online</option>
          <option value="offline">Offline</option>
          <option value="hybrid">Hybrid</option>
        </select>

        <select
          aria-label="Filter by timeframe"
          className={selectClass}
          value={filters.timeframe}
          onChange={(e) => updateFilter('timeframe', e.target.value)}
        >
          <option value="">Any timeframe</option>
          <option value="upcoming">Upcoming</option>
          <option value="live">Live now</option>
          <option value="past">Past</option>
        </select>

        <div className="flex gap-2">
          <select
            aria-label="Filter by status"
            className={selectClass}
            value={filters.status}
            onChange={(e) => updateFilter('status', e.target.value)}
          >
            <option value="">All statuses</option>
            <option value="published">Published</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            aria-label="Sort hackathons"
            className={selectClass}
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="startDate">Soonest</option>
            <option value="prizePool">Top Prize</option>
          </select>
        </div>

        {hasActiveFilters && (
          <div className="flex justify-end sm:col-span-2 lg:col-span-5">
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <X className="h-3.5 w-3.5" />
              Clear filters
            </Button>
          </div>
        )}
      </div>

      {state.loading ? (
        <HackathonCardSkeleton count={6} />
      ) : state.error ? (
        <EmptyState
          icon={AlertCircle}
          title="Could not load hackathons"
          description={state.error}
          action={
            <Button variant="outline" onClick={loadHackathons}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          }
        />
      ) : state.hackathons.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No hackathons found"
          description={
            hasActiveFilters
              ? 'No events matched your search and filters. Try broadening your query.'
              : 'No published hackathons are available right now. Check back soon!'
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" onClick={resetFilters}>
                Reset filters
              </Button>
            ) : canCreate ? (
              <Button asChild>
                <Link to="/dashboard/hackathons/new">Create the first hackathon</Link>
              </Button>
            ) : null
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {state.hackathons.map((hackathon) => (
              <HackathonCard key={hackathon.id} hackathon={hackathon} />
            ))}
          </div>

          <Pagination
            pagination={state.pagination}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
          />
        </>
      )}
    </div>
  );
}
