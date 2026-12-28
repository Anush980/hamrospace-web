'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CalendarDays, Info } from 'lucide-react';
import { Button } from '../ui/Button';
import { Checkbox, TextArea } from '../ui/Field';
import { Img } from '../ui/Img';
import { Notice } from '../ui/bits';
import { useSession } from '../providers/SessionProvider';
import { api } from '@/lib/client/api';
import { ApiError, friendlyMessage } from '@/lib/errors';
import { PRICING_UNIT, PROPERTY_LABEL, formatDate, formatRs } from '@/lib/format';
import type { PricingType, PropertyType } from '@/lib/types';

interface ReserveListing {
  id: string;
  slug: string;
  title: string;
  area: string;
  rent: number;
  deposit?: number;
  pricingType: PricingType;
  propertyType: PropertyType;
  coverImageUrl: string | null;
  houseRules: string[];
  maxGuests?: number;
  availableFrom?: string;
  available: boolean;
}

function minDate(availableFrom?: string) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const t = d.toISOString().slice(0, 10);
  const f = availableFrom?.slice(0, 10);
  return f && f > t ? f : t;
}

const HOW = [
  'Send your request. Nothing is charged yet.',
  'The host reviews it and accepts or declines.',
  'Once accepted, pay the booking fee with Khalti or eSewa.',
  'The exact address unlocks. Pay the rest at check-in.',
];

export function ReserveForm({ listing: l, initial }: { listing: ReserveListing; initial: { moveIn?: string; guests: number; nights: number } }) {
  const router = useRouter();
  const { user } = useSession();
  const min = useMemo(() => minDate(l.availableFrom), [l.availableFrom]);
  const perNight = l.pricingType === 'PER_NIGHT';
  const guestMax = l.maxGuests && l.maxGuests > 0 ? l.maxGuests : 10;

  const [step, setStep] = useState<1 | 2>(1);
  const [moveIn, setMoveIn] = useState(initial.moveIn && initial.moveIn >= min ? initial.moveIn : '');
  const [guests, setGuests] = useState(Math.min(Math.max(initial.guests, 1), guestMax));
  const [nights, setNights] = useState(Math.max(initial.nights, 1));
  const [notes, setNotes] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | undefined>();

  const listingHref = `/listings/${l.id}/${l.slug}`;
  const rulesNeeded = l.houseRules.length > 0;

  function next() {
    if (!moveIn) return setDateError('Choose a move-in date.');
    if (moveIn < min) return setDateError('Choose a date from tomorrow onwards.');
    setDateError(undefined);
    setStep(2);
    window.scrollTo({ top: 0 });
  }

  async function submit() {
    if (rulesNeeded && !agreed) return setError('Please agree to the house rules to continue.');
    setLoading(true);
    setError(null);
    try {
      const b = await api<{ id: string }>('v1/bookings/create', {
        method: 'POST',
        body: {
          listingId: l.id,
          moveInDate: `${moveIn}T00:00:00`,
          numberOfGuests: guests,
          notes: notes.trim() || undefined,
          ...(perNight ? { numberOfNights: nights } : {}),
          ...(rulesNeeded ? { houseRulesAccepted: true } : {}),
        },
      });
      router.push(`/account/bookings/${b.id}?sent=1`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return;
      setError(friendlyMessage(e, 'We could not send your request. Please try again.'));
      setLoading(false);
    }
  }

  const stepper = (label: string, value: number, set: (n: number) => void, lo: number, hi: number) => (
    <div className="flex items-center justify-between rounded-control border border-line px-4 py-2">
      <span className="text-[15px] font-semibold text-ink">{label}</span>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= lo} onClick={() => set(value - 1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-edge text-lg text-ink disabled:opacity-40">&minus;</button>
        <span className="tnum w-6 text-center font-bold text-ink" aria-live="polite">{value}</span>
        <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= hi} onClick={() => set(value + 1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-edge text-lg text-ink disabled:opacity-40">+</button>
      </div>
    </div>
  );

  const tile = (
    <div className="flex gap-4 rounded-card border border-line p-3">
      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-control bg-line"><Img src={l.coverImageUrl} alt="" /></div>
      <div className="min-w-0 self-center">
        <p className="line-clamp-1 font-bold text-ink">{l.title}</p>
        <p className="text-sm text-muted">{PROPERTY_LABEL[l.propertyType]} in {l.area}</p>
        <p className="mt-1 text-[15px]"><span className="tnum font-extrabold text-ink">{formatRs(l.rent)}</span> <span className="text-muted">{PRICING_UNIT[l.pricingType]}</span></p>
      </div>
    </div>
  );

  const details = (
    <section className="rounded-card border border-line p-5" aria-labelledby="pd">
      <h2 id="pd" className="text-lg font-bold">Price details</h2>
      <dl className="mt-3 space-y-2.5 text-[15px]">
        <div className="flex justify-between gap-4"><dt>Rent</dt><dd className="tnum font-semibold text-ink">{formatRs(l.rent)} {PRICING_UNIT[l.pricingType]}</dd></div>
        {l.deposit ? <div className="flex justify-between gap-4"><dt>Security deposit</dt><dd className="tnum font-semibold text-ink">{formatRs(l.deposit)}</dd></div> : null}
        <div className="flex justify-between gap-4 border-t border-line pt-3"><dt className="font-bold text-ink">Booking fee</dt><dd className="font-semibold text-ink">Shown when accepted</dd></div>
      </dl>
      <p className="mt-3 text-sm text-muted">You pay the booking fee online once the host accepts. The rest is paid at check-in.</p>
    </section>
  );

  return (
    <div>
      <Link href={listingHref} className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-ink hover:text-accent">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back to the place
      </Link>
      <p className="mt-4 text-sm font-semibold text-muted">Step {step} of 2</p>
      <h1 className="mt-1 text-[28px] font-extrabold tracking-tight">{step === 1 ? 'Your request' : 'Agree and send'}</h1>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-line" aria-hidden><div className="h-full bg-brand transition-all" style={{ width: step === 1 ? '50%' : '100%' }} /></div>

      {user && user.isEmailVerified === false && (
        <Notice tone="warn" className="mt-5">
          Verify your email to book. <Link className="font-bold text-accent underline" href={`/verify-email?from=${encodeURIComponent(`/listings/${l.id}/reserve`)}`}>Verify now</Link>
        </Notice>
      )}
      {!l.available && <Notice tone="warn" className="mt-5">This place is not available right now.</Notice>}

      <div className="mt-6 grid gap-8 md:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {tile}
          {step === 1 ? (
            <>
              <div>
                <label htmlFor="rf-date" className="mb-1.5 block text-[13px] font-bold text-ink">Move-in date</label>
                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden />
                  <input id="rf-date" type="date" min={min} value={moveIn} onChange={(e) => setMoveIn(e.target.value)} aria-invalid={dateError ? true : undefined}
                    className="min-h-[48px] w-full rounded-control border border-edge bg-surface pl-11 pr-3.5 text-[15px] text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25" />
                </div>
                {dateError && <p className="mt-1.5 text-[13px] font-medium text-danger">{dateError}</p>}
              </div>
              {stepper('Guests', guests, setGuests, 1, guestMax)}
              {perNight && stepper('Nights', nights, setNights, 1, 90)}
              <div>
                <TextArea label="Message to the host (optional)" value={notes} maxLength={500} onChange={(e) => setNotes(e.target.value)} placeholder="Tell the host a little about yourself and why you’re moving." />
                <p className="mt-1 text-right text-xs text-muted">{notes.length}/500</p>
              </div>
              <Button size="lg" className="w-full md:w-auto" onClick={next} disabled={!l.available}>Continue</Button>
            </>
          ) : (
            <>
              <section aria-labelledby="hiw">
                <h2 id="hiw" className="text-lg font-bold">How it works</h2>
                <ol className="mt-3 space-y-3">
                  {HOW.map((t, i) => (
                    <li key={t} className="flex gap-3 text-[15px]">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-extrabold text-brand-softink">{i + 1}</span>
                      <span className="pt-0.5">{t}</span>
                    </li>
                  ))}
                </ol>
              </section>

              {rulesNeeded && (
                <section aria-labelledby="hr">
                  <h2 id="hr" className="text-lg font-bold">House rules</h2>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px]">{l.houseRules.map((r) => <li key={r}>{r}</li>)}</ul>
                  <Checkbox className="mt-3" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} label="I agree to follow these house rules" />
                </section>
              )}

              <section className="rounded-card border border-line p-5" aria-labelledby="rs">
                <h2 id="rs" className="text-lg font-bold">Your request</h2>
                <dl className="mt-3 space-y-2 text-[15px]">
                  <div className="flex justify-between"><dt>Move-in</dt><dd className="font-semibold text-ink">{formatDate(moveIn)}</dd></div>
                  <div className="flex justify-between"><dt>Guests</dt><dd className="font-semibold text-ink">{guests}</dd></div>
                  {perNight && <div className="flex justify-between"><dt>Nights</dt><dd className="font-semibold text-ink">{nights}</dd></div>}
                  {notes.trim() && <div><dt>Message</dt><dd className="mt-1 text-ink">{notes.trim()}</dd></div>}
                </dl>
              </section>

              {error && <Notice tone="bad">{error}</Notice>}
              <div className="flex flex-wrap gap-3">
                <Button variant="secondary" size="lg" onClick={() => setStep(1)} disabled={loading}>Back</Button>
                <Button size="lg" loading={loading} onClick={submit} disabled={!l.available}>Send booking request</Button>
              </div>
              <p className="flex items-start gap-2 text-sm text-muted"><Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />Nothing is charged yet.</p>
            </>
          )}
        </div>
        <div>{details}</div>
      </div>
    </div>
  );
}
