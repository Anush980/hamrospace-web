import { Skeleton } from '@/components/ui/bits';

export default function Loading() {
  return (
    <div className="container-page py-6" role="status" aria-label="Loading home service">
      <Skeleton className="h-4 w-48" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_1fr]">
        <Skeleton className="aspect-[4/3] w-full rounded-card" />
        <div>
          <Skeleton className="h-7 w-28 rounded-full" />
          <Skeleton className="mt-3 h-10 w-3/4" />
          <Skeleton className="mt-3 h-4 w-1/2" />
          <Skeleton className="mt-5 h-24 w-full rounded-2xl" />
          <Skeleton className="mt-6 h-5 w-32" />
          <Skeleton className="mt-2 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-5/6" />
        </div>
      </div>
    </div>
  );
}
