import { CardSkeleton, Skeleton } from '@/components/ui/bits';

export default function Loading() {
  return (
    <div className="container-page py-6" role="status" aria-label="Loading places">
      <div className="flex gap-2.5 border-b border-line pb-3">
        <Skeleton className="h-11 w-44 rounded-full" /><Skeleton className="h-11 w-28 rounded-full" /><Skeleton className="h-11 w-28 rounded-full" />
      </div>
      <div className="mt-8 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
      </div>
    </div>
  );
}
