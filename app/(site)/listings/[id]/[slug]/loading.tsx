import { Skeleton } from '@/components/ui/bits';

export default function Loading() {
  return (
    <div className="container-page pb-28 pt-6 lg:pb-12" role="status" aria-label="Loading place">
      <Skeleton className="h-4 w-56" />
      <Skeleton className="mt-4 h-9 w-2/3 max-w-xl" />
      <Skeleton className="mt-3 h-4 w-64" />
      <div className="mt-5 grid gap-8 lg:grid-cols-[1.65fr_1fr]">
        <div>
          <Skeleton className="aspect-[16/10] w-full rounded-card" />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
          </div>
          <Skeleton className="mt-8 h-5 w-40" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-5/6" />
        </div>
        <Skeleton className="h-96 w-full rounded-card" />
      </div>
    </div>
  );
}
