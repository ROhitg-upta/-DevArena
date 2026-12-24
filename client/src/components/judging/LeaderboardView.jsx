import { Fragment, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, ExternalLink, Medal, Search, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

const PODIUM_META = {
  1: {
    label: '1st Place',
    cardClass:
      'rounded-[28px] border-[#d49b1a]/45 bg-gradient-to-b from-[#fef6df] to-card dark:from-[#2b2109] dark:to-card',
    badgeClass: 'border-[#d49b1a]/35 bg-[#eab308]/15 text-[#8a5a00] dark:text-[#fde047]',
    orderClass: 'md:order-2 md:-translate-y-3',
  },
  2: {
    label: '2nd Place',
    cardClass:
      'rounded-[24px] border-[#94a3b8]/45 bg-gradient-to-b from-[#f2f4f7] to-card dark:from-[#1f2328] dark:to-card',
    badgeClass: 'border-[#94a3b8]/35 bg-[#94a3b8]/15 text-[#475569] dark:text-[#e2e8f0]',
    orderClass: 'md:order-1',
  },
  3: {
    label: '3rd Place',
    cardClass:
      'rounded-[24px] border-[#c26b2e]/40 bg-gradient-to-b from-[#fbefe6] to-card dark:from-[#29170b] dark:to-card',
    badgeClass: 'border-[#c26b2e]/35 bg-[#d97706]/15 text-[#7c3a10] dark:text-[#fdba74]',
    orderClass: 'md:order-3',
  },
};

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'TM';

export function LeaderboardView({ entries = [], showFilters = true }) {
  const [expandedId, setExpandedId] = useState(null);
  const [query, setQuery] = useState('');
  const [scoreFilter, setScoreFilter] = useState('all');

  const podium = entries.filter((item) => item.judgesCount > 0).slice(0, 3);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (scoreFilter === 'scored' && entry.judgesCount <= 0) return false;
      if (scoreFilter === 'top10' && entry.rank > 10) return false;
      if (!q) return true;
      return (
        entry.submission?.title?.toLowerCase().includes(q) ||
        entry.team?.name?.toLowerCase().includes(q)
      );
    });
  }, [entries, query, scoreFilter]);

  return (
    <div className="space-y-8">
      {/* Podium */}
      {podium.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:items-end">
          {podium.map((entry) => {
            const meta = PODIUM_META[entry.rank] || PODIUM_META[3];
            return (
              <Card
                key={entry.submission.id}
                className={cn('overflow-hidden shadow-[var(--elev-md)] transition-transform duration-200 hover:-translate-y-1', meta.cardClass, meta.orderClass)}
              >
                <CardContent className="space-y-4 p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.06em]',
                        meta.badgeClass
                      )}
                    >
                      {entry.rank === 1 ? (
                        <Trophy className="h-3.5 w-3.5" strokeWidth={2} />
                      ) : (
                        <Medal className="h-3.5 w-3.5" strokeWidth={2} />
                      )}
                      {meta.label}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {entry.judgesCount} judge{entry.judgesCount === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <Avatar
                      fallback={getInitials(entry.team?.name)}
                      seed={entry.team?.name}
                      className="h-12 w-12"
                    />
                    <div className="min-w-0">
                      <Link
                        to={`/projects/${entry.submission.id}`}
                        className="line-clamp-1 font-display text-xl font-semibold tracking-[-0.025em] text-foreground hover:text-primary"
                      >
                        {entry.submission.title}
                      </Link>
                      <p className="truncate text-sm text-muted-foreground">
                        Team {entry.team.name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between border-t border-hairline pt-4">
                    <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                      Weighted Score
                    </span>
                    <span className="font-display text-3xl font-semibold tracking-[-0.03em] text-primary tabular-nums">
                      {Number(entry.averageScore).toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Sticky Filter Toolbar */}
      {showFilters && entries.length > 0 && (
        <div className="glass-nav sticky top-[68px] z-20 flex flex-col gap-3 rounded-[20px] border border-hairline p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 sm:max-w-xs">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search team or project..."
              aria-label="Filter leaderboard"
              leftIcon={<Search strokeWidth={1.75} />}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Ranked' },
              { id: 'top10', label: 'Top 10' },
              { id: 'scored', label: 'Scored Only' },
            ].map((chip) => {
              const active = scoreFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setScoreFilter(chip.id)}
                  aria-pressed={active}
                  className={cn(
                    'inline-flex h-9 items-center rounded-full border px-3.5 text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-hairline bg-card text-foreground-secondary hover:border-border-strong'
                  )}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto rounded-[20px] border border-hairline bg-card shadow-[var(--elev-sm)] md:block">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 border-b border-hairline bg-surface-inset font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
            <tr>
              <th className="px-5 py-3.5">Rank</th>
              <th className="px-5 py-3.5">Team</th>
              <th className="px-5 py-3.5">Project</th>
              <th className="px-5 py-3.5 text-right">Score</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Breakdown</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {filteredEntries.map((entry) => {
              const isOpen = expandedId === entry.submission.id;
              return (
                <Fragment key={entry.submission.id}>
                  <tr className="transition-colors hover:bg-surface-inset/50">
                    <td className="px-5 py-4 font-mono text-sm font-semibold text-foreground tabular-nums">
                      #{entry.rank}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          fallback={getInitials(entry.team?.name)}
                          seed={entry.team?.name}
                          className="h-8 w-8"
                        />
                        <span className="font-medium text-foreground">{entry.team.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        to={`/projects/${entry.submission.id}`}
                        className="inline-flex items-center gap-1.5 font-medium text-foreground hover:text-primary"
                      >
                        <span>{entry.submission.title}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-60" />
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-sm font-bold text-primary tabular-nums">
                      {Number(entry.averageScore).toFixed(2)}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={entry.judgesCount > 0 ? 'success' : 'secondary'} size="sm">
                        {entry.judgesCount > 0
                          ? `${entry.judgesCount} judge${entry.judgesCount === 1 ? '' : 's'}`
                          : 'Awaiting'}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {entry.criteriaAverages?.length > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setExpandedId(isOpen ? null : entry.submission.id)}
                          aria-expanded={isOpen}
                        >
                          Criteria
                          {isOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      )}
                    </td>
                  </tr>

                  {isOpen && (
                    <tr className="bg-surface-inset/50">
                      <td colSpan={6} className="px-6 py-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                          {entry.criteriaAverages.map((crit) => (
                            <div
                              key={crit.criterionId}
                              className="rounded-[14px] border border-hairline bg-card p-3.5"
                            >
                              <p className="truncate text-xs text-muted-foreground">{crit.name}</p>
                              <p className="mt-1 font-mono text-sm font-bold text-foreground tabular-nums">
                                {Number(crit.average).toFixed(2)} / {crit.maxScore}
                              </p>
                              <p className="font-mono text-[11px] text-muted-foreground">
                                Weight {crit.weight}%
                              </p>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {filteredEntries.map((entry) => (
          <Card key={entry.submission.id}>
            <CardContent className="flex items-center justify-between gap-3 p-4">
              <div className="flex min-w-0 items-center gap-3">
                <Badge variant="mono" size="sm" className="shrink-0 tabular-nums">
                  #{entry.rank}
                </Badge>
                <div className="min-w-0">
                  <Link
                    to={`/projects/${entry.submission.id}`}
                    className="block truncate font-display text-base font-semibold text-foreground hover:text-primary"
                  >
                    {entry.submission.title}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    Team {entry.team.name} · {entry.judgesCount} judge{entry.judgesCount === 1 ? '' : 's'}
                  </p>
                </div>
              </div>
              <span className="shrink-0 font-mono text-lg font-bold text-primary tabular-nums">
                {Number(entry.averageScore).toFixed(2)}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
