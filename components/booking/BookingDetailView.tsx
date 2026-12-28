'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, CheckCircle2, Clock, ExternalLink, Lock, Phone } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { Button, ButtonLink } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { TextArea } from '../ui/Field';
import { Notice, Skeleton } from '../ui/bits';
import { useToast } from '../ui/Toast';
import { api } from '@/lib/client/api';
import { friendlyMessage } from '@/lib/errors';
import { STATUS, UNLOCKED } from '@/lib/booking';
import { PRICING_UNIT, enumLabel, formatDate, formatDateTime, formatRs } from '@/lib/format';
import type { BookingDetail, Gateway } from '@/lib/types';
import { cn } from '@/lib/cn';

interface InitiateResponse { paymentId: string; redirectUrl: string; amount: number; gateway: Gateway; expiresAt?: string }
interface Preview { guestRefundAmount?: number; refundPercent?: number; message?: string; paidOnline?: boolean }

const GATEWAYS: { id: Gateway; label: string; hint: string }[] = [
  { id: 'KHALTI', label: 'Khalti', hint: 'Pay with your Khalti wallet or linked bank.' },
  { id: 'ESEWA', label: 'eSewa', hint: 'Pay with your eSewa wallet.' },
];

export function BookingDetailView({ id }: { id: string }) {
  const qc = useQueryClient();
  const toast = useToast();
  const sent = useSearchParams().get('sent') === '1';
  const [payOpen, setPayOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const q = useQuery({
    queryKey: ['booking', id],
    queryFn: () => api<BookingDetail>(`v1/bookings/${id}`),
    refetchInterval: 60_000,
  });

  if (q.isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-1/2" /><Skeleton className="h-28 w-full rounded-card" /><Skeleton className="h-64 w-full rounded-card" /></div>;
  if (q.isError || !q.data) {
    return (
      <Notice tone="bad">
        <p className="font-bold text-ink">Could not load this booking</p>
        <p className="mt-1">{friendlyMessage(q.error)}</p>
        <Button className="mt-3" size="sm" onClick={() => q.refetch()}>Try again</Button>
      </Notice>
    );
  }

  const b = q.data;
  const meta = STATUS[b.status] ?? STATUS.PENDING;
  const unlocked = UNLOCKED.includes(b.status);
  const canCancel = ['REQUESTED', 'ACCEPTED', 'PAID', 'CONFIRMED', 'PENDING'].includes(b.status);
  const BannerIcon = meta.tone === 'good' ? CheckCircle2 : meta.tone === 'bad' ? AlertCircle : Clock;

  return (
    <div className="max-w-3xl">
      <Link href="/account/bookings" className="text-sm font-bold text-ink hover:text-accent">Back to bookings</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-[28px] font-extrabold tracking-tight">{b.listingTitle}</h1>
        <StatusBadge status={b.status} />
      </div>

      {sent && b.status === 'REQUESTED' && (
        <Notice tone="good" className="mt-5">
          <p className="font-bold text-ink">Request sent</p>
          <p className="mt-1">The host will respond soon. We’ll show the update here. Nothing has been charged.</p>
        </Notice>
      )}

      <section
        aria-label="Booking status"
        className={cn('mt-5 flex gap-4 rounded-card border p-5', meta.tone === 'good' && 'border-success/30 bg-success-soft', meta.tone === 'bad' && 'border-line bg-subtle', meta.tone === 'wait' && 'border-line bg-subtle')}
      >
        <BannerIcon className={cn('mt-0.5 h-6 w-6 shrink-0', meta.tone === 'good' ? 'text-success' : meta.tone === 'bad' ? 'text-danger' : 'text-muted')} aria-hidden />
        <div>
          <h2 className={cn('text-lg font-bold', meta.tone === 'bad' && 'text-danger')}>{meta.title}</h2>
          <p className="mt-1 text-[15px]">{meta.next}</p>
          {b.status === 'ACCEPTED' && b.paymentDueAt && <p className="mt-2 text-sm font-semibold text-ink">Pay before {formatDateTime(b.paymentDueAt)}.</p>}
          {b.status === 'ACCEPTED' && <Button className="mt-4" onClick={() => setPayOpen(true)}>Pay booking fee{b.bookingFeeAmount ? ` (${formatRs(b.bookingFeeAmount)})` : ''}</Button>}
        </div>
      </section>

      <section className="mt-6 rounded-card border border-line p-5" aria-labelledby="addr-h">
        <h2 id="addr-h" className="text-lg font-bold">Address and host</h2>
        {unlocked && b.listingAddress ? (
          <div className="mt-3 space-y-3 text-[15px]">
            <p className="font-semibold text-ink">{b.listingAddress}</p>
            {b.listingLatitude && b.listingLongitude ? (
              <a className="inline-flex items-center gap-2 font-bold text-accent hover:underline" target="_blank" rel="noopener noreferrer"
                href={`https://www.openstreetmap.org/?mlat=${b.listingLatitude}&mlon=${b.listingLongitude}#map=17/${b.listingLatitude}/${b.listingLongitude}`}>
                <ExternalLink className="h-4 w-4" aria-hidden /> Open in OpenStreetMap
              </a>
            ) : null}
            {b.ownerName && <p>Host: <span className="font-semibold text-ink">{b.ownerName}</span></p>}
            {b.ownerPhone && (
              <a href={`tel:${b.ownerPhone}`} className="inline-flex min-h-[44px] items-center gap-2 rounded-btn border border-ink px-5 font-bold text-ink hover:bg-subtle dark:border-edge">
                <Phone className="h-4 w-4" aria-hidden /> {b.ownerPhone}
              </a>
            )}
            {b.amountDueAtCheckIn ? <p className="font-semibold text-ink">Pay {formatRs(b.amountDueAtCheckIn)} to the host at check-in.</p> : null}
          </div>
        ) : (
          <p className="mt-3 flex items-start gap-2 text-[15px]"><Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden />The exact address and the host’s phone number unlock once the booking fee is paid.</p>
        )}
      </section>

      <section className="mt-6 rounded-card border border-line p-5" aria-labelledby="det-h">
        <h2 id="det-h" className="text-lg font-bold">Details</h2>
        <dl className="mt-4 space-y-3 text-[15px]">
          {([
            ['Move-in', formatDate(b.moveInDate)],
            b.numberOfGuests ? ['Guests', String(b.numberOfGuests)] : null,
            b.numberOfNights ? ['Nights', String(b.numberOfNights)] : null,
            b.monthlyRent ? ['Rent', `${formatRs(b.monthlyRent)} ${PRICING_UNIT[b.pricingType]}`] : null,
            b.totalPrice ? ['Total', formatRs(b.totalPrice)] : null,
            b.securityDepositAmount ? ['Security deposit', formatRs(b.securityDepositAmount)] : null,
            b.bookingFeeAmount ? ['Booking fee', formatRs(b.bookingFeeAmount)] : null,
            b.amountDueAtCheckIn ? ['Due at check-in', formatRs(b.amountDueAtCheckIn)] : null,
            b.bookingFeePaidAt ? ['Fee paid on', formatDateTime(b.bookingFeePaidAt)] : null,
            b.paymentMethod ? ['Payment method', enumLabel(b.paymentMethod)] : null,
            b.notes ? ['Your message', b.notes] : null,
            b.cancellationReason ? ['Reason', b.cancellationReason] : null,
          ].filter(Boolean) as [string, string][]).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 border-b border-line pb-3 last:border-0 last:pb-0"><dt>{k}</dt><dd className="max-w-[60%] text-right font-semibold text-ink">{v}</dd></div>
          ))}
        </dl>
      </section>

      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href={`/listings/${b.listingId}`} variant="secondary">View place</ButtonLink>
        {canCancel && <Button variant="secondary" onClick={() => setCancelOpen(true)}>Cancel booking</Button>}
      </div>

      <PayModal open={payOpen} onClose={() => setPayOpen(false)} booking={b} />
      <CancelModal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        booking={b}
        onDone={() => {
          qc.invalidateQueries({ queryKey: ['booking', id] });
          qc.invalidateQueries({ queryKey: ['bookings', 'me'] });
          toast.push('Booking cancelled', 'success');
        }}
      />
    </div>
  );
}

function PayModal({ open, onClose, booking: b }: { open: boolean; onClose: () => void; booking: BookingDetail }) {
  const [gateway, setGateway] = useState<Gateway>('KHALTI');
  const cfg = useQuery({
    queryKey: ['payments', 'config'],
    enabled: open,
    queryFn: () => api<Record<string, boolean>>('v1/payments/config'),
    retry: false,
  });
  // Keys are not documented, so match loosely. If the config cannot be read, offer both.
  const enabled = (g: Gateway) => {
    const entries = Object.entries(cfg.data ?? {});
    if (!entries.length) return true;
    const hit = entries.find(([k]) => k.toLowerCase().includes(g.toLowerCase()));
    return hit ? Boolean(hit[1]) : true;
  };
  const options = GATEWAYS.filter((g) => enabled(g.id));

  const pay = useMutation({
    mutationFn: () => api<InitiateResponse>(`v1/bookings/${b.id}/payments/initiate`, { method: 'POST', body: { gateway } }),
    onSuccess: (r) => {
      try { sessionStorage.setItem(`hs-pay-${b.id}`, r.paymentId); } catch {}
      window.location.href = r.redirectUrl;
    },
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Pay booking fee"
      footer={<Button size="lg" className="w-full" loading={pay.isPending} onClick={() => pay.mutate()}>{b.bookingFeeAmount ? `Pay ${formatRs(b.bookingFeeAmount)}` : 'Continue to payment'}</Button>}
    >
      <p className="text-[15px]">This secures the place and unlocks the exact address. You pay the rest to the host at check-in.</p>
      {b.paymentDueAt && <p className="mt-2 text-sm font-semibold text-ink">Pay before {formatDateTime(b.paymentDueAt)}.</p>}
      <fieldset className="mt-5">
        <legend className="mb-2 text-[13px] font-bold text-ink">Pay with</legend>
        <div className="space-y-2">
          {options.map((g) => (
            <label key={g.id} className={cn('flex min-h-[64px] cursor-pointer items-center gap-3 rounded-control border p-3.5', gateway === g.id ? 'border-accent bg-brand-soft' : 'border-edge')}>
              <input type="radio" name="gateway" checked={gateway === g.id} onChange={() => setGateway(g.id)} className="h-5 w-5 accent-[rgb(var(--brand))]" />
              <span><span className="block font-bold text-ink">{g.label}</span><span className="block text-sm text-muted">{g.hint}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      {pay.isError && <Notice tone="bad" className="mt-4">{friendlyMessage(pay.error, 'We could not start the payment. Please try again.')}</Notice>}
    </Modal>
  );
}

function CancelModal({ open, onClose, booking: b, onDone }: { open: boolean; onClose: () => void; booking: BookingDetail; onDone: () => void }) {
  const [reason, setReason] = useState('');
  const preview = useQuery({
    queryKey: ['cancel-preview', b.id],
    enabled: open,
    retry: false,
    queryFn: () => api<Preview>(`v1/bookings/${b.id}/cancellation-preview`),
  });
  const cancel = useMutation({
    mutationFn: () => api(`v1/bookings/${b.id}`, { method: 'PATCH', body: { cancellationReason: reason.trim() } }),
    onSuccess: () => { onClose(); onDone(); },
  });
  const paid = UNLOCKED.includes(b.status);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Cancel booking"
      footer={
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onClose}>Keep booking</Button>
          <Button variant="danger" className="flex-1" loading={cancel.isPending} disabled={reason.trim().length < 3} onClick={() => cancel.mutate()}>Cancel booking</Button>
        </div>
      }
    >
      {paid && <Notice tone="warn" className="mb-4">You already paid the booking fee. Cancelling may affect your refund.</Notice>}
      {preview.data?.message && <Notice className="mb-4">{preview.data.message}</Notice>}
      <TextArea label="Why are you cancelling?" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder="A short reason helps the host." />
      {cancel.isError && <Notice tone="bad" className="mt-4">{friendlyMessage(cancel.error, 'We could not cancel this booking. Please try again.')}</Notice>}
    </Modal>
  );
}
