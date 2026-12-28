'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { Button, ButtonLink } from '../ui/Button';
import { EmptyState, Skeleton } from '../ui/bits';
import { api } from '@/lib/client/api';
import { friendlyMessage } from '@/lib/errors';
import { ACTIVE, STATUS } from '@/lib/booking';
import { PRICING_UNIT, formatDate, formatRs } from '@/lib/format';
import type { BookingSummary } from '@/lib/types';
import { cn } from '@/lib/cn';

export function BookingsList() {
  const [tab, setTab] = useState<'active' | 'past'>('active');
  const q = useQuery({
    queryKey: ['bookings', 'me'],
    queryFn: async () => {
      const page = await api<{ content?: BookingSummary[] }>('v1/bookings/me', { query: { pageNumber: 0, pageSize: 50 } });
      return page?.content ?? [];
    },
    refetchInterval: 60_000, // no push notifications yet: poll while the page is open
  });

  const all = q.data ?? [];
  const list = all.filter((b) => (tab === 'active') === ACTIVE.includes(b.status));

  return (
    <div>
      <h1 className="text-[28px] font-extrabold tracking-tight">Your bookings</h1>
      <div role="tablist" aria-label="Bookings" className="mt-5 inline-flex rounded-full bg-subtle p-1">
        {(['active', 'past'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={cn('min-h-[40px] rounded-full px-6 text-sm font-bold', tab === t ? 'bg-brand-soft text-brand-softink' : 'text-body')}>
            {t === 'active' ? 'Active' : 'Past'}
          </button>
        ))}
      </div>

      <div className="mt-6" aria-live="polite">
        {q.isLoading ? (
          <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 w-full rounded-card" />)}</div>
        ) : q.isError ? (
          <EmptyState icon={<CalendarDays className="h-7 w-7" aria-hidden />} title="Could not load your bookings" action={<Button onClick={() => q.refetch()}>Try again</Button>}>
            {friendlyMessage(q.error)}
          </EmptyState>
        ) : list.length === 0 ? (
          <EmptyState icon={<CalendarDays className="h-7 w-7" aria-hidden />} title={tab === 'active' ? 'No active bookings' : 'No past bookings'} action={<ButtonLink href="/search">Find a place</ButtonLink>}>
            {tab === 'active' ? 'When you send a booking request it shows up here, with what to do next.' : 'Finished and closed bookings will appear here.'}
          </EmptyState>
        ) : (
          <ul className="space-y-3">
            {list.map((b) => (
              <li key={b.id}>
                <Link href={`/account/bookings/${b.id}`} className="block rounded-card border border-line bg-surface p-5 shadow-card transition-colors hover:border-edge">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="line-clamp-1 text-base font-bold text-ink">{b.listingTitle}</p>
                      <p className="mt-0.5 text-sm text-muted">Move-in {formatDate(b.moveInDate)}</p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="mt-3 text-sm text-body">{STATUS[b.status]?.next}</p>
                  {b.monthlyRent ? <p className="mt-2 text-sm"><span className="tnum font-bold text-ink">{formatRs(b.monthlyRent)}</span> <span className="text-muted">{PRICING_UNIT[b.pricingType]}</span></p> : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
