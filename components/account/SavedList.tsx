'use client';
import { useQuery } from '@tanstack/react-query';
import { Bookmark } from 'lucide-react';
import { ListingCard } from '../listing/ListingCard';
import { CardSkeleton, EmptyState, Notice } from '../ui/bits';
import { ButtonLink } from '../ui/Button';
import { useSession } from '../providers/SessionProvider';
import { useSaved } from '@/lib/client/useSaved';
import { getJson } from '@/lib/client/api';
import type { PublicCard } from '@/lib/types';

export function SavedList() {
  const { user, loading } = useSession();
  const { ids, ready } = useSaved();
  const key = ids.join(',');
  const q = useQuery({
    queryKey: ['saved', 'list', user ? 'user' : 'guest', key],
    enabled: !loading && ready,
    queryFn: async () => {
      if (user) return (await getJson<{ items: PublicCard[] }>('/api/saved')).items;
      if (!ids.length) return [];
      return (await getJson<{ items: PublicCard[] }>(`/api/public/listings?ids=${encodeURIComponent(ids.join(','))}`)).items;
    },
  });
  const items = (q.data ?? []).filter((l) => ids.includes(l.id));

  if (loading || !ready || q.isLoading) {
    return <div className="mt-8 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <CardSkeleton key={i} />)}</div>;
  }
  return (
    <div className="mt-6">
      {!user && <Notice className="mb-6">Saved places are kept on this device. Log in to keep them on your account.</Notice>}
      {items.length === 0 ? (
        <EmptyState icon={<Bookmark className="h-7 w-7" aria-hidden />} title="Nothing saved yet" action={<ButtonLink href="/search">Find a place</ButtonLink>}>
          Tap the bookmark on any place to keep it here.
        </EmptyState>
      ) : (
        <ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((l) => <li key={l.id}><ListingCard listing={l} /></li>)}
        </ul>
      )}
    </div>
  );
}
