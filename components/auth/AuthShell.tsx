import Link from 'next/link';
import { X } from 'lucide-react';
import { Logo } from '../layout/Logo';

const POINTS = ['Search by area and distance', 'Verified hosts you can trust', 'Pay the booking fee with Khalti or eSewa'];

export function AuthShell({ title, subtitle, children, closeHref = '/' }: { title: string; subtitle?: string; children: React.ReactNode; closeHref?: string }) {
  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-brand lg:block">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-white/10" aria-hidden />
        <div className="absolute -bottom-32 -right-20 h-[28rem] w-[28rem] rounded-full bg-black/10" aria-hidden />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link href="/" className="inline-flex items-center gap-3" aria-label="HamroSpace home">
            <svg viewBox="10 0 80 98" width="36" height="44" aria-hidden>
              <path fill="#fff" d="M50 94C50 94 16 62 16 38a34 34 0 0 1 68 0C84 62 50 94 50 94Z" />
              <path fill="#C8102E" d="M50 22 71 39h-5v18H34V39h-5Z" />
              <rect x="45.5" y="43" width="9" height="14" rx="1.5" fill="#fff" />
            </svg>
            <span className="text-2xl font-extrabold tracking-tight">HamroSpace</span>
          </Link>
          <div>
            <h2 className="max-w-md text-4xl font-extrabold leading-tight tracking-tight">Find your space, close to home.</h2>
            <p className="mt-4 max-w-md text-base text-white/80">Rooms, flats and houses across Nepal, from hosts you can trust.</p>
            <ul className="mt-8 space-y-3 text-sm text-white/85">
              {POINTS.map((p) => (
                <li key={p} className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-white/80" aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-sm text-white/60">Rent homes. Shop local.</p>
        </div>
      </aside>

      <div className="relative flex items-center justify-center px-5 py-12 sm:px-6">
        <Link
          href={closeHref}
          aria-label="Close"
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-subtle"
        >
          <X className="h-5 w-5" aria-hidden />
        </Link>
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
