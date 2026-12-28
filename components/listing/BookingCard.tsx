'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { CalendarDays, Lock, X } from 'lucide-react';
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
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const perNight = pricingType === 'PER_NIGHT';
  const guestMax = maxGuests && maxGuests > 0 ? maxGuests : 10;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dateRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  function reserve() {
    if (date && date < min) {
      setError('Choose a move-in date from the available date onwards.');
      return;
    }
    const sp = new URLSearchParams();
    if (date) sp.set('moveIn', date);
    sp.set('guests', String(guests));
    if (perNight) sp.set('nights', String(nights));
    router.push(`/listings/${id}/reserve?${sp.toString()}`);
  }

  function openPicker() {
    setError(null);
    setOpen(true);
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

  const dateField = (
    <div>
      <label htmlFor="move-in" className="mb-1.5 block text-[13px] font-bold text-ink">Move-in date</label>
      <input
        ref={dateRef}
        id="move-in"
        type="date"
        min={min}
        value={date}
        onChange={(e) => {
          setDate(e.target.value);
          setError(null);
        }}
        className="min-h-[48px] w-full rounded-xl border border-edge bg-surface px-3.5 text-sm text-ink transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
      />
      {error && <p className="mt-1.5 text-[13px] font-semibold text-danger" role="alert">{error}</p>}
    </div>
  );

  const sheet = open && mounted && createPortal(
    <div className="fixed inset-0 z-[2000] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="reserve-title">
      <button type="button" tabIndex={-1} aria-label="Close booking panel" onClick={() => setOpen(false)} className="absolute inset-0 cursor-default bg-black/50 backdrop-blur-[2px]" />
      <div className="relative w-full max-h-[92vh] overflow-y-auto rounded-t-2xl border border-line bg-surface p-5 shadow-pop sm:max-w-md sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id="reserve-title" className="text-lg font-extrabold tracking-tight text-ink">Reserve this place</h2>
            <p className="mt-0.5 text-sm text-muted">You won’t be charged yet.</p>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink hover:bg-subtle">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="rounded-xl border border-line bg-subtle/60 p-4">
          <p className="flex items-baseline gap-1.5">
            <span className="tnum text-2xl font-extrabold text-ink">{formatRs(rent)}</span>
            <span className="text-sm text-muted">{PRICING_UNIT[pricingType]}</span>
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden />
            {date ? `Move-in ${date}` : 'Pick a move-in date'}
          </p>
        </div>

        <div className="mt-4">{dateField}</div>

        <div className="mt-2 divide-y divide-line">
          {stepper('Guests', guests, setGuests, 1, guestMax)}
          {perNight && stepper('Nights', nights, setNights, 1, 90)}
        </div>

        {available ? (
          <Button size="lg" className="mt-4 w-full" onClick={reserve}>Continue to booking</Button>
        ) : (
          <Notice tone="warn" className="mt-4">Not available right now.</Notice>
        )}
        <p className="mt-3 text-center text-sm font-semibold text-ink">You won’t be charged yet</p>
      </div>
    </div>,
    document.body,
  );

  return (
    <>
      <div className="hidden rounded-card border border-line bg-surface p-5 shadow-card lg:block">
        <p>
          <span className="tnum text-2xl font-extrabold text-ink">{formatRs(rent)}</span> <span className="text-muted">{PRICING_UNIT[pricingType]}</span>
        </p>

        <div className="mt-2 divide-y divide-line">
          {stepper('Guests', guests, setGuests, 1, guestMax)}
          {perNight && stepper('Nights', nights, setNights, 1, 90)}
        </div>

        {available ? (
          <Button size="lg" className="mt-4 w-full" onClick={openPicker}>Reserve</Button>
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

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-canvas/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-4">
          <p className="leading-tight">
            <span className="tnum text-lg font-extrabold text-ink">{formatRs(rent)}</span>
            <span className="block text-xs text-muted">{PRICING_UNIT[pricingType]}</span>
          </p>
          {available ? (
            <Button size="lg" className="min-w-[132px]" onClick={openPicker}>Reserve</Button>
          ) : (
            <span className="text-sm font-semibold text-muted">Not available</span>
          )}
        </div>
      </div>

      {sheet}
    </>
  );
}
