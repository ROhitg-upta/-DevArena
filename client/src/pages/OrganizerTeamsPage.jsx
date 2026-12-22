import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Crown,
  Eye,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import { listHackathonTeamsApi } from '@/api/team.api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { Pagination } from '@/components/hackathons/Pagination';
import { TeamCapacityBar } from '@/components/teams/TeamCapacityBar';

const STATUS_BADGE = {
  forming: 'outline',
  complete: 'default',
  locked: 'success',
};

export function OrganizerTeamsPage() {
  const { hackathonId } = useParams();
  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState({ search: '', status: '', page: 1, limit: 10 });
  const [state, setState] = useState({
    loading: true,
    error: '',
    hackathon: null,
    teams: [],
    pagination: null,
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

  const loadTeams = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const response = await listHackathonTeamsApi(hackathonId, filters);
      setState({
        loading: false,
        error: '',
        hackathon: response.data?.hackathon || null,
        teams: response.data?.teams || [],
        pagination: response.data?.pagination || null,
      });
    } catch (err) {
      setState({
        loading: false,
        error: err.message || 'Could not load teams.',
        hackathon: null,
        teams: [],
        pagination: null,
      });
    }
  }, [hackathonId, filters]);

  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  const hasFilters = Boolean(filters.search || filters.status);

  return (
    <div className="animate-page-in mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="space-y-2">
        <Link
          to="/dashboard/hackathons"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Hackathons
        </Link>

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {state.hackathon?.title || 'Hackathon'} — Teams
            </h1>
            <p className="text-sm text-muted-foreground">
              Registered team rosters and lock status overview.
            </p>
          </div>
          {state.hackathon && (
            <Badge variant="outline" className="w-fit gap-1.5 py-1">
              <Eye className="h-3.5 w-3.5" />
              Read-only view
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by team name..."
            className="pl-9 pr-8"
            aria-label="Search teams"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Clear search"
              className="absolute inset-y-0 right-0 flex w-8 items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <select
          aria-label="Filter teams by status"
          className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-44"
          value={filters.status}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, status: e.target.value, page: 1 }))
          }
        >
          <option value="">All statuses</option>
          <option value="forming">Forming</option>
          <option value="complete">Complete</option>
          <option value="locked">Locked</option>
        </select>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchInput('');
              setFilters({ search: '', status: '', page: 1, limit: 10 });
            }}
          >
            Clear
          </Button>
        )}
      </div>

      {state.loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-16 w-full animate-pulse rounded-xl border border-border bg-muted/50"
            />
          ))}
        </div>
      ) : state.error ? (
        <EmptyState
          icon={AlertCircle}
          title="Could not load teams"
          description={state.error}
          action={
            <Button variant="outline" onClick={loadTeams}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          }
        />
      ) : state.teams.length === 0 ? (
        <EmptyState
          icon={Users}
          title={hasFilters ? 'No matching teams' : 'No teams formed yet'}
          description={
            hasFilters
              ? 'Try a different team name or status filter.'
              : 'Once participants register and create teams, they will appear here.'
          }
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-medium text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Team</th>
                  <th className="px-4 py-3">Leader</th>
                  <th className="px-4 py-3">Capacity</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Members</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.teams.map((team) => {
                  const leaderName =
                    typeof team.leader === 'object' ? team.leader?.name : 'Leader';
                  return (
                    <tr key={team.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-4 py-3.5 font-semibold text-foreground">{team.name}</td>
                      <td className="px-4 py-3.5 text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Crown className="h-3.5 w-3.5 text-primary" />
                          {leaderName}
                        </span>
                      </td>
                      <td className="w-48 px-4 py-3.5">
                        <TeamCapacityBar
                          current={team.memberCount}
                          max={team.maxSize}
                          min={state.hackathon?.minTeamSize ?? 1}
                        />
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={STATUS_BADGE[team.status] || 'secondary'}
                          className="capitalize"
                        >
                          {team.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {team.members
                          .map((m) => (typeof m.user === 'object' ? m.user?.name : 'Member'))
                          .join(', ')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 gap-3 md:hidden">
            {state.teams.map((team) => {
              const leaderName =
                typeof team.leader === 'object' ? team.leader?.name : 'Leader';
              return (
                <Card key={team.id}>
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate font-semibold text-foreground">{team.name}</h3>
                      <Badge
                        variant={STATUS_BADGE[team.status] || 'secondary'}
                        className="capitalize"
                      >
                        {team.status}
                      </Badge>
                    </div>
                    <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Crown className="h-3.5 w-3.5 text-primary" />
                      Leader: <span className="font-medium text-foreground">{leaderName}</span>
                    </p>
                    <TeamCapacityBar
                      current={team.memberCount}
                      max={team.maxSize}
                      min={state.hackathon?.minTeamSize ?? 1}
                    />
                    <p className="text-xs text-muted-foreground">
                      {team.members
                        .map((m) => (typeof m.user === 'object' ? m.user?.name : 'Member'))
                        .join(', ')}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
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
