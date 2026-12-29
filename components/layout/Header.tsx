'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { UserMenu } from './UserMenu';
import { NotificationBell } from './NotificationBell';
import { ButtonLink, buttonClasses } from '../ui/Button';
import { useSession } from '../providers/SessionProvider';
import { cn } from '@/lib/cn';

const NAV = [
  { href: '/search', label: 'Search' },
  { href: '/home-services', label: 'Home services' },
  { href: '/for-hosts', label: 'For hosts' },
  { href: '/download', label: 'Download app' },
];

export function Header() {
  const pathname = usePathname();
  const { user, loading } = useSession();
  const [open, setOpen] = useState(false);
  const here = encodeURIComponent(pathname || '/');

  useEffect(() => setOpen(false), [pathname]);

  const link = (active: boolean) =>
    cn('rounded-full px-3.5 py-2 text-[15px] font-semibold transition-colors', active ? 'bg-brand-soft text-brand-softink' : 'text-ink hover:bg-subtle');

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-4">
        <Logo />
        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={link(pathname.startsWith(n.href))} aria-current={pathname.startsWith(n.href) ? 'page' : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <ButtonLink href="/for-hosts" variant="secondary" className="hidden lg:inline-flex">
            List your place
          </ButtonLink>
          {user ? (
            <>
              <NotificationBell />
              <UserMenu />
            </>
          ) : (
            !loading && (
              <div className="hidden items-center gap-1.5 sm:flex">
                <Link href={`/login?from=${here}`} className={buttonClasses('ghost')}>
                  Log in
                </Link>
                <Link href={`/signup?from=${here}`} className={buttonClasses('primary')}>
                  Sign up
                </Link>
              </div>
            )
          )}
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-subtle md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line bg-canvas md:hidden">
          <div className="container-page flex flex-col gap-1 py-3">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="flex min-h-[48px] items-center rounded-control px-3 text-base font-semibold text-ink hover:bg-subtle">
                {n.label}
              </Link>
            ))}
            <Link href="/saved" className="flex min-h-[48px] items-center rounded-control px-3 text-base font-semibold text-ink hover:bg-subtle">
              Saved places
            </Link>
            {!user && !loading && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link href={`/login?from=${here}`} className={buttonClasses('secondary')}>
                  Log in
                </Link>
                <Link href={`/signup?from=${here}`} className={buttonClasses('primary')}>
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
