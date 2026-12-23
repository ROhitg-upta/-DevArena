import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, ExternalLink, Medal, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const PODIUM_META = {
  1: {
    label: '1st Place',
    ringClass: 'border-amber-500/50 bg-amber-500/5',
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    orderClass: 'md:order-2 md:-translate-y-2',
  },
  2: {
    label: '2nd Place',
    ringClass: 'border-slate-400/50 bg-slate-400/5',
    badgeClass: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
    orderClass: 'md:order-1',
  },
  3: {
    label: '3rd Place',
    ringClass: 'border-orange-500/40 bg-orange-500/5',
    badgeClass: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30',
    orderClass: 'md:order-3',
  },
};

export function LeaderboardView({ entries = [] }) {
  const [expandedId, setExpandedId] = useState(null);

  const podium = entries.filter((item) => item.judgesCount > 0).slice(0, 3);

  return (
    <div className="space-y-8">
      {podium.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
          {podium.map((entry) => {
            const meta = PODIUM_META[entry.rank] || PODIUM_META[3];
            return (
              <Card
                key={entry.submission.id}
                className={cn('transition-colors', meta.ringClass, meta.orderClass)}
              >
                <CardContent className="space-y-3 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                        meta.badgeClass
                      )}
                    >
                      {entry.rank === 1 ? (
                        <Trophy className="h-3.5 w-3.5" />
                      ) : (
                        <Medal className="h-3.5 w-3.5" />
                      )}
                      {meta.label}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {entry.judgesCount} judge{entry.judgesCount === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <Link
                      to={`/projects/${entry.submission.id}`}
                      className="line-clamp-1 text-lg font-bold tracking-tight text-foreground hover:text-primary"
                    >
                      {entry.submission.title}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">
                      Team {entry.team.name}
                    </p>
                  </div>

                  <div className="flex items-baseline justify-between border-t border-border pt-3">
                    <span className="text-xs text-muted-foreground">Avg score</span>
                    <span className="text-2xl font-bold text-primary tabular-nums">
                      {Number(entry.averageScore).toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/40 text-xs font-medium text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Rank</th>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Team</th>
              <th className="px-4 py-3 text-right">Judges</th>
              <th className="px-4 py-3 text-right">Avg Score</th>
              <th className="px-4 py-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {entries.map((entry) => {
              const isOpen = expandedId === entry.submission.id;
              return (
                <Fragment key={entry.submission.id}>
                  <tr
                    className="transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3.5 font-bold text-foreground tabular-nums">
                      #{entry.rank}
                    </td>
                    <td className="px-4 py-3.5">
                      <Link
                        to={`/projects/${entry.submission.id}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-primary"
                      >
                        <span>{entry.submission.title}</span>
                        <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground">{entry.team.name}</td>
                    <td className="px-4 py-3.5 text-right text-muted-foreground tabular-nums">
                      {entry.judgesCount}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-primary tabular-nums">
                      {Number(entry.averageScore).toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {entry.criteriaAverages?.length > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setExpandedId(isOpen ? null : entry.submission.id)
                          }
                          aria-expanded={isOpen}
                        >
                          Breakdown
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
                    <tr className="bg-muted/20">
                      <td colSpan={6} className="px-6 py-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                          {entry.criteriaAverages.map((crit) => (
                            <div
                              key={crit.criterionId}
                              className="rounded-lg border border-border bg-card p-3"
                            >
                              <p className="truncate text-xs text-muted-foreground">
                                {crit.name}
                              </p>
                              <p className="mt-1 text-sm font-bold text-foreground tabular-nums">
                                {Number(crit.average).toFixed(2)} / {crit.maxScore}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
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

      <div className="grid grid-cols-1 gap-3 md:hidden">
        {entries.map((entry) => (
          <Card key={entry.submission.id}>
            <CardContent className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="tabular-nums">
                      #{entry.rank}
                    </Badge>
                    <Link
                      to={`/projects/${entry.submission.id}`}
                      className="truncate text-sm font-semibold text-foreground hover:text-primary"
                    >
                      {entry.submission.title}
                    </Link>
                  </div>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    Team {entry.team.name}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-bold text-primary tabular-nums">
                    {Number(entry.averageScore).toFixed(2)}
                  </p>
                  <p className="text-[11px] text-muted-foreground tabular-nums">
                    {entry.judgesCount} judge{entry.judgesCount === 1 ? '' : 's'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
