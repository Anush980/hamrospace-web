'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Pencil, SlidersHorizontal } from 'lucide-react';
import { LocationModal } from './LocationModal';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Checkbox, Select } from '../ui/Field';
import { useStoredLocation } from '@/lib/client/useStoredLocation';
import { PURPOSE_LABEL } from '@/lib/format';
import { RADIUS_PRESETS, toSearchParams, type SearchState, type StoredLocation } from '@/lib/search';
import type { Amenity, ListingPurpose, ListingTypeInfo } from '@/lib/types';
import { cn } from '@/lib/cn';

export function FilterBar({ state, amenities, listingTypes, activeCount }: { state: SearchState; amenities: Amenity[]; listingTypes: ListingTypeInfo[]; activeCount: number }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [, saveLoc] = useStoredLocation();
  const [locOpen, setLocOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [draft, setDraft] = useState(state);

  const push = (next: Partial<SearchState>) => {
    const merged = { ...state, ...next, page: 1 };
    const qs = toSearchParams(merged).toString();
    start(() => router.push(`/search${qs ? `?${qs}` : ''}`));
  };

  const pill = 'inline-flex min-h-[44px] items-center gap-2 rounded-full border border-edge bg-surface px-4 text-sm font-bold text-ink hover:bg-subtle';
  const hasPoint = state.lat !== undefined;

  return (
    <div className={cn('flex flex-wrap items-center gap-2.5', pending && 'opacity-70')} aria-busy={pending}>
      <button type="button" onClick={() => setLocOpen(true)} className={cn(pill, 'max-w-full')} aria-label="Change search location">
        <MapPin className="h-4 w-4 shrink-0 text-accent" aria-hidden />
        <span className="truncate">{state.q ?? (hasPoint ? 'Pinned location' : 'Choose a place')}</span>
        <Pencil className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden />
      </button>

      {hasPoint && (
        <label className="inline-flex items-center">
          <span className="sr-only">Distance from the chosen place</span>
          <select value={state.radius} onChange={(e) => push({ radius: Number(e.target.value) })} className={cn(pill, 'appearance-none pr-4')}>
            {RADIUS_PRESETS.map((r) => <option key={r} value={r}>{r} km</option>)}
          </select>
        </label>
      )}

      <label className="inline-flex items-center">
        <span className="sr-only">Property type</span>
        <select value={state.type ?? ''} onChange={(e) => push({ type: e.target.value || undefined })} className={cn(pill, 'appearance-none pr-4')}>
          <option value="">Any type</option>
          {listingTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </label>

      <button type="button" onClick={() => { setDraft(state); setDrawer(true); }} className={pill}>
        <SlidersHorizontal className="h-4 w-4" aria-hidden /> Filters
        {activeCount > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-extrabold text-white">{activeCount}</span>}
      </button>

      <LocationModal
        open={locOpen}
        onClose={() => setLocOpen(false)}
        initial={state.q}
        onSelect={(l: StoredLocation) => { saveLoc(l); push({ q: l.label, lat: l.lat, lng: l.lng, radius: state.radius || 5 }); }}
      />

      <Modal
        open={drawer}
        onClose={() => setDrawer(false)}
        title="Filters"
        variant="drawer"
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => { push({ type: undefined, purpose: undefined, min: undefined, max: undefined, verified: false, amenities: [] }); setDrawer(false); }}>Clear all</Button>
            <Button className="flex-1" onClick={() => { push(draft); setDrawer(false); }}>Show places</Button>
          </div>
        }
      >
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Property type" value={draft.type ?? ''} onChange={(e) => setDraft({ ...draft, type: e.target.value || undefined })}>
              <option value="">Any type</option>
              {listingTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
            <Select label="Purpose" value={draft.purpose ?? ''} onChange={(e) => setDraft({ ...draft, purpose: (e.target.value || undefined) as ListingPurpose | undefined })}>
              <option value="">Rent or sale</option>
              {(Object.keys(PURPOSE_LABEL) as ListingPurpose[]).map((p) => <option key={p} value={p}>{PURPOSE_LABEL[p]}</option>)}
            </Select>
          </div>

          <fieldset>
            <legend className="mb-1.5 text-[13px] font-bold text-ink">Budget (Rs)</legend>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="f-min" className="sr-only">Minimum</label>
                <input id="f-min" inputMode="numeric" placeholder="Min" value={draft.min ?? ''} onChange={(e) => setDraft({ ...draft, min: e.target.value ? Number(e.target.value.replace(/\D/g, '')) : undefined })}
                  className="min-h-[48px] w-full rounded-control border border-edge bg-surface px-3.5 text-[15px] text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25" />
              </div>
              <div>
                <label htmlFor="f-max" className="sr-only">Maximum</label>
                <input id="f-max" inputMode="numeric" placeholder="Max" value={draft.max ?? ''} onChange={(e) => setDraft({ ...draft, max: e.target.value ? Number(e.target.value.replace(/\D/g, '')) : undefined })}
                  className="min-h-[48px] w-full rounded-control border border-edge bg-surface px-3.5 text-[15px] text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25" />
              </div>
            </div>
          </fieldset>

          {draft.lat !== undefined && (
            <fieldset>
              <legend className="mb-2 text-[13px] font-bold text-ink">Distance from {draft.q ?? 'your place'}</legend>
              <div className="flex flex-wrap gap-2">
                {RADIUS_PRESETS.map((r) => (
                  <button key={r} type="button" aria-pressed={draft.radius === r} onClick={() => setDraft({ ...draft, radius: r })}
                    className={cn('min-h-[40px] rounded-full border px-4 text-sm font-bold', draft.radius === r ? 'border-accent bg-brand-soft text-brand-softink' : 'border-edge text-ink')}>
                    {r} km
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <Checkbox checked={draft.verified} onChange={(e) => setDraft({ ...draft, verified: e.target.checked })} label="Verified hosts only" />

          {amenities.length > 0 && (
            <fieldset>
              <legend className="mb-2 text-[13px] font-bold text-ink">Amenities</legend>
              <div className="flex flex-wrap gap-2">
                {amenities.map((a) => {
                  const on = draft.amenities.includes(a.id);
                  return (
                    <button key={a.id} type="button" aria-pressed={on}
                      onClick={() => setDraft({ ...draft, amenities: on ? draft.amenities.filter((x) => x !== a.id) : [...draft.amenities, a.id] })}
                      className={cn('min-h-[40px] rounded-full border px-4 text-sm font-semibold', on ? 'border-accent bg-brand-soft text-brand-softink' : 'border-edge text-ink')}>
                      {a.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}
        </div>
      </Modal>
    </div>
  );
}
