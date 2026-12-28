import Link from 'next/link';
import { Logo } from './Logo';
import { StoreButtons } from './StoreButtons';
import { STORE_LINKS } from '@/lib/server/config';

const COLUMNS = [
  {
    title: 'Explore',
    links: [
      { href: '/search', label: 'Search places' },
      { href: '/search?type=ROOM', label: 'Rooms' },
      { href: '/search?type=FLAT', label: 'Flats' },
      { href: '/search?type=SHUTTER', label: 'Shops' },
      { href: '/saved', label: 'Saved places' },
    ],
  },
  {
    title: 'Hosts',
    links: [
      { href: '/for-hosts', label: 'List your place' },
      { href: '/how-it-works', label: 'How it works' },
      { href: '/help', label: 'Help and FAQ' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About' },
      { href: '/contact', label: 'Contact' },
      { href: '/download', label: 'Get the app' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/terms', label: 'Terms of service' },
      { href: '/privacy', label: 'Privacy policy' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-subtle">
      <div className="container-page py-12">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <Logo />
            <p className="mt-3 text-[15px] font-semibold text-ink">Rent homes. Shop local.</p>
            <p className="mt-2 max-w-xs text-sm text-muted">Rooms, flats, apartments, houses and shop shutters across Nepal.</p>
            <StoreButtons links={STORE_LINKS} className="mt-5" />
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLUMNS.map((c) => (
              <div key={c.title}>
                <h2 className="text-sm font-extrabold text-ink">{c.title}</h2>
                <ul className="mt-3 space-y-1">
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="inline-flex min-h-[32px] items-center text-sm text-body hover:text-accent">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-sm text-muted">
          <p>© {new Date().getFullYear()} HamroSpace</p>
          <p>Language: English</p>
        </div>
      </div>
    </footer>
  );
}
