'use client';
import dynamic from 'next/dynamic';
import { Skeleton } from '../ui/bits';

const ApproxMap = dynamic(() => import('./ApproxMap'), {
  ssr: false,
  loading: () => <Skeleton className="h-[320px] w-full rounded-card" />,
});

export function ApproxMapLazy(props: { lat: number; lng: number; radius: number; label: string }) {
  return <ApproxMap {...props} />;
}
