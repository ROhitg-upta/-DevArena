import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  Pencil,
  Plus,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function TeamSubmissionCard({ team, submission = null, isLeader = false }) {
  if (!team || team.optimistic) return null;

  const percent = submission?.checklist?.percent ?? 0;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <FolderGit2 className="h-4 w-4 text-primary" />
              Project Submission
            </CardTitle>
            {submission ? (
              <Badge
                variant={
                  submission.status === 'submitted'
                    ? 'success'
                    : submission.status === 'disqualified'
                      ? 'destructive'
                      : 'secondary'
                }
                className="capitalize"
              >
                {submission.status}
              </Badge>
            ) : (
              <Badge variant="outline">Not started</Badge>
            )}
          </div>
          <CardDescription>
            {submission
              ? submission.title
              : isLeader
                ? 'Start a draft early — changes auto-save until you submit.'
                : 'Your team leader will create and submit the project.'}
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!submission ? (
            isLeader && (
              <Button size="sm" asChild>
                <Link to={`/submissions/new?teamId=${team.id}`}>
                  <Plus className="h-3.5 w-3.5" />
                  Start submission
                </Link>
              </Button>
            )
          ) : (
            <>
              {submission.status === 'submitted' && (
                <Button size="sm" variant="outline" asChild>
                  <Link to={`/projects/${submission.id}`}>
                    <ExternalLink className="h-3.5 w-3.5" />
                    Public page
                  </Link>
                </Button>
              )}
              <Button size="sm" asChild>
                <Link to={`/submissions/${submission.id}/edit`}>
                  <Pencil className="h-3.5 w-3.5" />
                  {isLeader && !submission.isReadOnly ? 'Open workspace' : 'View submission'}
                </Link>
              </Button>
            </>
          )}
        </div>
      </CardHeader>

      {submission && (
        <CardContent className="space-y-3 pt-0">
          {submission.status === 'disqualified' ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-destructive/35 bg-destructive/10 p-3 text-xs text-destructive"
            >
              <Ban className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                <span className="font-semibold">Disqualified:</span>{' '}
                {submission.disqualificationReason || 'Contact the organizer for details.'}
              </p>
            </div>
          ) : submission.status === 'submitted' ? (
            <p className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              Submitted and visible for judging.
              {submission.isReadOnly ? ' Deadline passed (read-only).' : ' Editable until deadline.'}
            </p>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Draft completeness
                </span>
                <span className="font-semibold text-foreground tabular-nums">{percent}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-200"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}
