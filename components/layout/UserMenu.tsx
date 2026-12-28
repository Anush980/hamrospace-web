'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bookmark, CalendarDays, ChevronDown, LogOut, User } from 'lucide-react';
import { useSession } from '../providers/SessionProvider';
import { Avatar } from '../ui/bits';
import { authCall } from '@/lib/client/api';

export function UserMenu() {
  const { user, refresh } = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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

  async function logout() {
    setOpen(false);
    try {
      await authCall('logout');
    } catch {}
    await refresh();
    router.push('/');
    router.refresh();
  }

  const item = 'flex min-h-[44px] items-center gap-3 rounded-control px-3 text-sm font-semibold text-ink hover:bg-subtle';
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
        className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-line py-1 pl-1 pr-2.5 hover:bg-subtle"
      >
        <Avatar name={user.fullName} url={user.profileImageUrl} size={34} />
        <ChevronDown className="h-4 w-4 text-muted" aria-hidden />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-64 rounded-card border border-line bg-surface p-2 shadow-pop">
          <div className="px-3 pb-2 pt-1.5">
            <p className="truncate text-sm font-bold text-ink">{user.fullName}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
          <div className="my-1 h-px bg-line" />
          <Link role="menuitem" href="/account/bookings" className={item} onClick={() => setOpen(false)}>
            <CalendarDays className="h-4 w-4" aria-hidden /> Bookings
          </Link>
          <Link role="menuitem" href="/saved" className={item} onClick={() => setOpen(false)}>
            <Bookmark className="h-4 w-4" aria-hidden /> Saved places
          </Link>
          <Link role="menuitem" href="/account" className={item} onClick={() => setOpen(false)}>
            <User className="h-4 w-4" aria-hidden /> Account
          </Link>
          <div className="my-1 h-px bg-line" />
          <button role="menuitem" type="button" onClick={logout} className={`${item} w-full text-left`}>
            <LogOut className="h-4 w-4" aria-hidden /> Log out
          </button>
        </div>
      )}
    </div>
  );
}
