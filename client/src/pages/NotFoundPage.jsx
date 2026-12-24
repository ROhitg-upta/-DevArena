import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-xl flex-col items-center justify-center gap-5 px-4 py-20 text-center">
      <p className="font-overline text-primary">ERROR 404</p>
      <p className="font-display text-[clamp(4.5rem,14vw,8.5rem)] font-semibold leading-none tracking-[-0.05em] text-foreground">
        404
      </p>
      <h1 className="font-display text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-3xl">
        This page wandered off the track.
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        The link you followed may be outdated, moved, or not published yet.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Button size="lg" asChild>
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
            Back home
          </Link>
        </Button>
        <Button variant="secondary" size="lg" asChild>
          <Link to="/hackathons">
            <Compass className="h-4 w-4" />
            Browse events
          </Link>
        </Button>
      </div>
    </div>
  );
}
