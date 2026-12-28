'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { CalendarDays, Bookmark, User } from 'lucide-react';
import { useSession } from '../providers/SessionProvider';
import { cn } from '@/lib/cn';

const TABS = [
  { href: '/account/bookings', label: 'Bookings', icon: CalendarDays },
  { href: '/saved', label: 'Saved', icon: Bookmark },
  { href: '/account', label: 'Account', icon: User },
];

export function AccountShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?from=${encodeURIComponent(pathname)}`);
  }, [loading, user, pathname, router]);

  return (
    <div className="container-page py-8">
      <nav aria-label="Account" className="mb-8 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t) => {
          const active = t.href === '/account' ? pathname === '/account' : pathname.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                '-mb-px flex min-h-[48px] items-center gap-2 border-b-2 px-4 text-[15px] font-bold',
                active ? 'border-brand text-ink' : 'border-transparent text-muted hover:text-ink',
              )}
            >
              <t.icon className="h-4 w-4" aria-hidden /> {t.label}
            </Link>
          );
        })}
      </nav>
      {loading || !user ? <div className="py-20 text-center text-muted" role="status">Loading your account…</div> : children}
    </div>
  );
}
