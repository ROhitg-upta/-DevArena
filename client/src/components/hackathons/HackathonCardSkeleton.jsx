import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function HackathonCardSkeleton({ count = 6, featured = false }) {
  if (featured) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {Array.from({ length: count }).map((_, index) => (
          <Card key={index} className="overflow-hidden rounded-[28px]">
            <Skeleton className="aspect-[16/9] w-full rounded-none sm:aspect-[21/10]" />
            <div className="space-y-3 p-6 sm:p-7">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-7 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <div className="flex justify-between pt-3">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="overflow-hidden rounded-[20px]">
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <div className="flex justify-between pt-3">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
