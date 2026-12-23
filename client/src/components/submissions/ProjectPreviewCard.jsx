import { Code2, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

export function ProjectPreviewCard({ form, submission, team }) {
  const title = form?.title?.trim() || 'Untitled Project';
  const tagline = form?.tagline?.trim() || 'Add a crisp one-line pitch for judges.';
  const thumbnailUrl = submission?.thumbnail?.url || '';
  const techStack = Array.isArray(form?.techStack) ? form.techStack : [];

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">Judge preview card</p>
      <Card className="overflow-hidden">
        <div className="aspect-[16/9] w-full bg-muted">
          {thumbnailUrl ? (
            <img src={thumbnailUrl} alt={title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground/50">
              <ImageIcon className="h-8 w-8" />
            </div>
          )}
        </div>

        <div className="space-y-2.5 p-4">
          <div className="space-y-1">
            <h4 className="line-clamp-1 text-base font-semibold text-foreground">{title}</h4>
            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{tagline}</p>
          </div>

          {techStack.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {techStack.slice(0, 4).map((item) => (
                <Badge key={item} variant="secondary" className="text-[10px] font-normal">
                  {item}
                </Badge>
              ))}
              {techStack.length > 4 && (
                <Badge variant="outline" className="text-[10px] font-normal">
                  +{techStack.length - 4}
                </Badge>
              )}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-border pt-2.5 text-[11px] text-muted-foreground">
            <span className="truncate">Team {team?.name || '—'}</span>
            <div className="flex items-center gap-2 shrink-0">
              {form?.githubUrl && <Code2 className="h-3.5 w-3.5 text-foreground" />}
              {form?.liveUrl && <ExternalLink className="h-3.5 w-3.5 text-primary" />}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
