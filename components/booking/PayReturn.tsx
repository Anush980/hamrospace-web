'use client';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { Button, ButtonLink } from '../ui/Button';
import { api } from '@/lib/client/api';
import { friendlyMessage } from '@/lib/errors';

interface Verify { status: string; message?: string; bookingStatus?: string }

/**
 * Where the payment gateway sends the user back. The backend does not yet document the web return URL,
 * so the payment id comes from ?paymentId=, or from what we stored just before redirecting.
 */
export function PayReturn({ bookingId }: { bookingId: string }) {
  const sp = useSearchParams();
  const [state, setState] = useState<'checking' | 'success' | 'pending' | 'failed' | 'unknown'>('checking');
  const [msg, setMsg] = useState<string>('');

  const verify = useCallback(async () => {
    let pid = sp.get('paymentId');
    if (!pid) {
      try { pid = sessionStorage.getItem(`hs-pay-${bookingId}`); } catch {}
    }
    if (!pid) return setState('unknown');
    setState('checking');
    try {
      const r = await api<Verify>(`v1/payments/${pid}/verify`, { method: 'POST' });
      setMsg(r.message ?? '');
      if (r.status === 'SUCCESS') {
        try { sessionStorage.removeItem(`hs-pay-${bookingId}`); } catch {}
        setState('success');
      } else if (r.status === 'INITIATED' || r.status === 'PENDING') setState('pending');
      else setState('failed');
    } catch (e) {
      setMsg(friendlyMessage(e));
      setState('pending');
    }
  }, [sp, bookingId]);

  useEffect(() => { verify(); }, [verify]);

  const box = 'flex flex-col items-center text-center';
  return (
    <div role="status" aria-live="polite" className={box}>
      {state === 'checking' && (<><Clock className="h-12 w-12 text-muted" aria-hidden /><h1 className="mt-4 text-2xl font-extrabold">Checking your payment…</h1><p className="mt-2">This only takes a moment.</p></>)}
      {state === 'success' && (<><CheckCircle2 className="h-12 w-12 text-success" aria-hidden /><h1 className="mt-4 text-2xl font-extrabold">Booking fee paid</h1><p className="mt-2">The exact address and the host’s phone number are now unlocked.</p><ButtonLink className="mt-6" href={`/account/bookings/${bookingId}`}>View booking</ButtonLink></>)}
      {state === 'pending' && (<><Clock className="h-12 w-12 text-warn" aria-hidden /><h1 className="mt-4 text-2xl font-extrabold">Payment not confirmed yet</h1><p className="mt-2">{msg || 'If you have just paid, it can take a minute to show up.'}</p><div className="mt-6 flex flex-wrap justify-center gap-3"><Button onClick={verify}>Check again</Button><ButtonLink variant="secondary" href={`/account/bookings/${bookingId}`}>View booking</ButtonLink></div></>)}
      {state === 'failed' && (<><XCircle className="h-12 w-12 text-danger" aria-hidden /><h1 className="mt-4 text-2xl font-extrabold">Payment did not go through</h1><p className="mt-2">{msg || 'You have not been charged for this attempt. You can try again from your booking.'}</p><ButtonLink className="mt-6" href={`/account/bookings/${bookingId}`}>Back to booking</ButtonLink></>)}
      {state === 'unknown' && (<><Clock className="h-12 w-12 text-muted" aria-hidden /><h1 className="mt-4 text-2xl font-extrabold">Check your booking</h1><p className="mt-2">We couldn’t find a payment to check. Open your booking to see its latest status.</p><ButtonLink className="mt-6" href={`/account/bookings/${bookingId}`}>View booking</ButtonLink></>)}
    </div>
  );
}
