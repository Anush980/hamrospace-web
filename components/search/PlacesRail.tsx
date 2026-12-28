'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ListingCard } from '../listing/ListingCard';
import { useStoredLocation } from '@/lib/client/useStoredLocation';
import { getJson } from '@/lib/client/api';
import { toSearchParams } from '@/lib/search';
import type { PageResult, PublicCard } from '@/lib/types';

/** Shows server-rendered places; swaps to places near the saved location when there is one. */
export function PlacesRail({ initial }: { initial: PublicCard[] }) {
  const [loc] = useStoredLocation();
  const [items, setItems] = useState(initial);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!loc) return;
    let live = true;
    getJson<PageResult<PublicCard>>(`/api/public/search?lat=${loc.lat}&lng=${loc.lng}&radius=15&pageSize=10`)
      .then((r) => {
        if (live && r.items.length) {
          setItems(r.items);
          setNear(true);
        }
      })
      .catch(() => {});
    return () => { live = false; };
  }, [loc]);

  if (!items.length) return null;
  const more = loc && near ? `/search?${toSearchParams({ q: loc.label, lat: loc.lat, lng: loc.lng, radius: 15 })}` : '/search';
  return (
    <section className="container-page mt-20" aria-labelledby="rail-h">
      <div className="flex items-end justify-between gap-4">
        <h2 id="rail-h" className="text-[28px] font-extrabold tracking-tight">{near && loc ? `Places near ${loc.label}` : 'Places to explore'}</h2>
        <Link href={more} className="min-h-[44px] content-center text-sm font-bold text-accent hover:underline">See all</Link>
      </div>
      <ul className="-mx-4 mt-6 flex snap-x gap-5 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
        {items.map((l) => (
          <li key={l.id} className="w-[270px] shrink-0 snap-start"><ListingCard listing={l} /></li>
        ))}
      </ul>
    </section>
  );
}
