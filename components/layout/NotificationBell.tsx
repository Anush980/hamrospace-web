'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
import { api } from '@/lib/client/api';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useSession } from '../providers/SessionProvider';
import { notificationHref, type AppNotification } from '@/lib/notifications';

interface NotificationPage {
  content: AppNotification[];
  totalElements: number;
  hasNext: boolean;
}

export function NotificationBell() {
  const { user } = useSession();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const unread = useQuery({
    queryKey: ['notifications', 'unread'],
    enabled: Boolean(user),
    queryFn: () => api<{ unreadCount: number }>('/v1/notifications/unread-count'),
    retry: false,
  });

  const list = useQuery({
    queryKey: ['notifications', 'list'],
    enabled: Boolean(user) && open,
    queryFn: () => api<NotificationPage>('/v1/notifications', { query: { pageNumber: 0, pageSize: 8 } }),
    retry: false,
  });

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) return null;

  const count = unread.data?.unreadCount ?? 0;
  const items = list.data?.content ?? [];

  async function markRead(n: AppNotification) {
    if (n.read) return;
    try {
      await api(`/v1/notifications/${n.id}/read`, { method: 'PATCH' });
      await qc.invalidateQueries({ queryKey: ['notifications'] });
    } catch {
      // A failed read receipt must not block navigation.
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={count > 0 ? `Notifications, ${count} unread` : 'Notifications'}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-subtle"
      >
        <Bell className="h-5 w-5" aria-hidden />
        {count > 0 && (
          <span className="tnum absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-extrabold text-white">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-card border border-line bg-surface p-1.5 shadow-pop">
          {list.isLoading ? (
            <p className="px-3 py-6 text-center text-sm text-muted">Loading…</p>
          ) : items.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-muted">No notifications yet.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {items.map((n) => {
                const href = notificationHref(n);
                const body = (
                  <>
                    <span className="flex items-center gap-2">
                      {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-brand" aria-hidden />}
                      <span className="text-sm font-bold text-ink">{n.title}</span>
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-muted">{n.message}</span>
                    <span className="mt-1 block text-[11px] text-muted">{formatDate(n.createdAt)}</span>
                  </>
                );
                const cls = cn('block rounded-control px-3 py-2.5 hover:bg-subtle', !n.read && 'bg-subtle/60');
                return (
                  <li key={n.id}>
                    {href ? (
                      <Link href={href} className={cls} onClick={() => { void markRead(n); setOpen(false); }}>{body}</Link>
                    ) : (
                      <button type="button" className={cn(cls, 'w-full text-left')} onClick={() => void markRead(n)}>{body}</button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
