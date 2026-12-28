'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { Button } from '../ui/Button';
import { Notice } from '../ui/bits';
import { PRICING_UNIT, formatRs } from '@/lib/format';
import type { PricingType } from '@/lib/types';

function tomorrowISO(from?: string) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const t = d.toISOString().slice(0, 10);
  if (from) {
    const f = from.slice(0, 10);
    if (f > t) return f;
  }
  return t;
}

export function BookingCard({
  id, rent, deposit, pricingType, available, maxGuests, availableFrom,
}: {
  id: string;
  rent: number;
  deposit?: number;
  pricingType: PricingType;
  available: boolean;
  maxGuests?: number;
  availableFrom?: string;
}) {
  const router = useRouter();
  const min = useMemo(() => tomorrowISO(availableFrom), [availableFrom]);
  const [date, setDate] = useState('');
  const [guests, setGuests] = useState(1);
  const [nights, setNights] = useState(1);
  const perNight = pricingType === 'PER_NIGHT';
  const guestMax = maxGuests && maxGuests > 0 ? maxGuests : 10;

  function reserve() {
    const sp = new URLSearchParams();
    if (date) sp.set('moveIn', date);
    sp.set('guests', String(guests));
    if (perNight) sp.set('nights', String(nights));
    router.push(`/listings/${id}/reserve?${sp.toString()}`);
  }

  const stepper = (label: string, value: number, set: (n: number) => void, lo: number, hi: number) => (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} onClick={() => set(Math.max(lo, value - 1))} disabled={value <= lo} className="flex h-10 w-10 items-center justify-center rounded-full border border-edge text-lg text-ink disabled:opacity-40">
          &minus;
        </button>
        <span className="tnum w-6 text-center font-bold text-ink" aria-live="polite">{value}</span>
        <button type="button" aria-label={`More ${label.toLowerCase()}`} onClick={() => set(Math.min(hi, value + 1))} disabled={value >= hi} className="flex h-10 w-10 items-center justify-center rounded-full border border-edge text-lg text-ink disabled:opacity-40">
          +
        </button>
      </div>
    </div>
  );

  return (
    <div className="rounded-card border border-line bg-surface p-5 shadow-card">
      <p>
        <span className="tnum text-2xl font-extrabold text-ink">{formatRs(rent)}</span> <span className="text-muted">{PRICING_UNIT[pricingType]}</span>
      </p>

      <div className="mt-4">
        <label htmlFor="move-in" className="mb-1.5 block text-[13px] font-bold text-ink">Move-in date</label>
        <input
          id="move-in"
          type="date"
          min={min}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="min-h-[48px] w-full rounded-control border border-edge bg-surface px-3.5 text-[15px] text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
        />
      </div>

      <div className="mt-2 divide-y divide-line">
        {stepper('Guests', guests, setGuests, 1, guestMax)}
        {perNight && stepper('Nights', nights, setNights, 1, 90)}
      </div>

      {available ? (
        <Button size="lg" className="mt-4 w-full" onClick={reserve}>Reserve</Button>
      ) : (
        <Notice tone="warn" className="mt-4">Not available right now.</Notice>
      )}
      {available && <p className="mt-3 text-center text-sm font-semibold text-ink">You won’t be charged yet</p>}

      <dl className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm">
        <div className="flex justify-between gap-4"><dt className="text-body">Rent</dt><dd className="tnum font-semibold text-ink">{formatRs(rent)} {PRICING_UNIT[pricingType]}</dd></div>
        {deposit ? <div className="flex justify-between gap-4"><dt className="text-body">Security deposit</dt><dd className="tnum font-semibold text-ink">{formatRs(deposit)}</dd></div> : null}
        <div className="flex justify-between gap-4"><dt className="text-body">Booking fee</dt><dd className="font-semibold text-ink">Shown when accepted</dd></div>
      </dl>
      <p className="mt-4 flex items-start gap-2 text-[13px] text-muted">
        <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        The exact address unlocks once the host accepts and you pay the booking fee.
      </p>
    </div>
  );
}
