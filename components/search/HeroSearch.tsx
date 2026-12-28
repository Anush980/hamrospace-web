'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { PlaceInput } from './PlaceInput';
import { Button } from '../ui/Button';
import { Select } from '../ui/Field';
import { useStoredLocation } from '@/lib/client/useStoredLocation';
import { toSearchParams, type StoredLocation } from '@/lib/search';
import type { ListingTypeInfo } from '@/lib/types';

const BUDGETS = [
  { v: '', label: 'Any budget' },
  { v: '0-10000', label: 'Up to Rs 10,000' },
  { v: '10000-25000', label: 'Rs 10,000 to 25,000' },
  { v: '25000-50000', label: 'Rs 25,000 to 50,000' },
  { v: '50000-', label: 'Rs 50,000 and above' },
];

export function HeroSearch({ listingTypes }: { listingTypes: ListingTypeInfo[] }) {
  const router = useRouter();
  const [stored, setStored] = useStoredLocation();
  const [place, setPlace] = useState<StoredLocation | null>(null);
  const [type, setType] = useState('');
  const [budget, setBudget] = useState('');

  useEffect(() => {
    if (stored && !place) setPlace(stored);
  }, [stored, place]);

  function go(e: React.FormEvent) {
    e.preventDefault();
    const [min, max] = budget ? budget.split('-') : ['', ''];
    const sp = toSearchParams({
      q: place?.label,
      lat: place?.lat,
      lng: place?.lng,
      radius: 5,
      type: type || undefined,
      min: min ? Number(min) : undefined,
      max: max ? Number(max) : undefined,
      verified: false,
      amenities: [],
      page: 1,
    });
    if (place) setStored(place);
    router.push(`/search${sp.toString() ? `?${sp}` : ''}`);
  }

  return (
    <form onSubmit={go} className="rounded-card border border-line bg-surface p-4 shadow-card sm:p-5" aria-label="Search for a place">
      <PlaceInput initial={place?.label ?? ''} onSelect={(l) => { setPlace(l); }} />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Select label="Property type" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">Any type</option>
          {listingTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </Select>
        <Select label="Budget (per month)" value={budget} onChange={(e) => setBudget(e.target.value)}>
          {BUDGETS.map((b) => <option key={b.v} value={b.v}>{b.label}</option>)}
        </Select>
      </div>
      <Button type="submit" size="lg" className="mt-4 w-full"><Search className="h-5 w-5" aria-hidden /> Search</Button>
    </form>
  );
}
