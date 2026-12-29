'use client';
import { useState } from 'react';
import Link from 'next/link';
import { LocateFixed, MapPin } from 'lucide-react';
import { ListingCard } from '../listing/ListingCard';
import type { PublicCard } from '@/lib/types';
import { DEFAULT_CENTRE } from '@/lib/search';

export function HomeRecommendations({
  initial,
  seeAllHref = '/search',
}: {
  initial: PublicCard[];
  seeAllHref?: string;
}) {
  const [items, setItems] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [usedLocation, setUsedLocation] = useState(false);

  async function loadNearby(latitude: number, longitude: number, usedGps: boolean) {
    try {
      const res = await fetch(
        `/api/public/recommendations?lat=${encodeURIComponent(latitude)}&lng=${encodeURIComponent(longitude)}&radiusKm=25`,
      );
      if (!res.ok) throw new Error('unavailable');
      const data = (await res.json()) as { items?: PublicCard[] };
      if (Array.isArray(data.items) && data.items.length > 0) {
        setItems(data.items);
        setUsedLocation(usedGps);
        setStatus(usedGps ? 'Showing places nearest to you first.' : 'Location unavailable — showing places near Kathmandu.');
      } else {
        setStatus(usedGps
          ? 'No places within 25 km yet. Showing our best matches instead.'
          : 'No places within 25 km of Kathmandu yet. Showing our best matches instead.');
      }
    } catch {
      setStatus('Couldn’t load nearby places. Showing our best matches instead.');
    } finally {
      setLoading(false);
    }
  }

  function applyKathmanduFallback() {
    setUsedLocation(false);
    setStatus('Location unavailable — showing places near Kathmandu.');
    void loadNearby(DEFAULT_CENTRE.lat, DEFAULT_CENTRE.lng, false);
  }

  function askLocation() {
    if (!('geolocation' in navigator)) {
      applyKathmanduFallback();
      return;
    }
    setLoading(true);
    setStatus(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => void loadNearby(pos.coords.latitude, pos.coords.longitude, true),
      () => applyKathmanduFallback(),
      { timeout: 10000, maximumAge: 300000 },
    );
  }

  return (
    <section className="container-page mt-16" aria-labelledby="recommended-h">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="recommended-h" className="text-2xl font-extrabold tracking-tight sm:text-[28px]">
            {usedLocation ? 'Recommended near you' : 'Recommended for you'}
          </h2>
          <p className="mt-1 max-w-xl text-[15px] text-muted">
            {usedLocation
              ? 'Closest available places based on your location.'
              : 'Picked from available places on HamroSpace. Share your location to see closer ones first.'}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={askLocation}
            disabled={loading}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-control border border-edge bg-surface px-4 text-sm font-bold text-ink transition hover:bg-subtle disabled:opacity-60"
          >
            {usedLocation ? <MapPin className="h-4 w-4" aria-hidden /> : <LocateFixed className="h-4 w-4" aria-hidden />}
            {loading ? 'Locating…' : usedLocation ? 'Using your location' : 'Use my location'}
          </button>
          <Link href={seeAllHref} className="hidden min-h-[44px] content-center text-sm font-bold text-accent hover:underline sm:inline-flex">
            See all
          </Link>
        </div>
      </div>
      <p className="mt-2 min-h-[20px] text-sm text-muted" aria-live="polite">{status}</p>

      {items.length > 0 ? (
        <ul className="mt-5 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.slice(0, 8).map((l, i) => (
            <li key={l.id}><ListingCard listing={l} priority={i < 4} /></li>
          ))}
        </ul>
      ) : (
        <div className="mt-5 rounded-2xl border border-line bg-surface p-8 text-center shadow-card">
          <p className="text-[15px]">We’re still learning what fits you. Browse all places to get started.</p>
          <Link href="/search" className="mt-3 inline-flex min-h-[44px] items-center text-sm font-bold text-accent hover:underline">
            Go to search
          </Link>
        </div>
      )}
    </section>
  );
}
