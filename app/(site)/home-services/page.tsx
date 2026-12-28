import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, Search, Wrench } from 'lucide-react';
import { getHomeServiceCategories, searchHomeServices, type HomeService } from '@/lib/server/homeServices';
import { formatRs } from '@/lib/format';
import { cn } from '@/lib/cn';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Home services in Nepal',
  description: 'Find approved plumbers, electricians, cleaners and movers on HamroSpace.',
  alternates: { canonical: '/home-services' },
  openGraph: {
    title: 'Home services in Nepal',
    description: 'Find approved plumbers, electricians, cleaners and movers on HamroSpace.',
    url: '/home-services',
  },
};

type Props = {
  searchParams: Promise<{ category?: string; q?: string }>;
};

function ServiceCard({ s }: { s: HomeService }) {
  return (
    <li>
      <Link
        href={`/home-services/${s.id}`}
        className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-card transition hover:border-brand/40"
      >
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-bold text-brand-softink">
          <Wrench className="h-3.5 w-3.5" aria-hidden />
          {s.categoryName}
        </span>
        <span className="mt-3 text-lg font-bold text-ink">{s.name}</span>
        {(s.city || s.address) && (
          <span className="mt-1 flex items-center gap-1 text-sm text-muted">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="line-clamp-1">{s.city || s.address}</span>
          </span>
        )}
        {s.description && <span className="mt-2 line-clamp-2 text-sm leading-relaxed text-body">{s.description}</span>}
        {typeof s.serviceCharge === 'number' && (
          <span className="mt-4 text-[15px] font-extrabold text-ink">
            {formatRs(s.serviceCharge)} <span className="text-sm font-medium text-muted">service charge</span>
          </span>
        )}
        <span className="mt-3 text-sm font-bold text-accent">View details</span>
      </Link>
    </li>
  );
}

export default async function HomeServicesPage({ searchParams }: Props) {
  const sp = await searchParams;
  const categories = await getHomeServiceCategories();
  const selectedCategory = categories.find((c) => c.id === sp.category);
  const q = (sp.q || '').trim();
  const result = await searchHomeServices({
    categoryId: selectedCategory?.id,
    q: q || undefined,
    pageSize: 12,
  }).catch(() => ({ items: [] as HomeService[], totalElements: 0 }));

  const qs = (patch: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const next = { ...(sp.category ? { category: sp.category } : {}), ...(q ? { q } : {}), ...patch };
    for (const [k, v] of Object.entries(next)) if (v) params.set(k, v);
    const str = params.toString();
    return str ? `/home-services?${str}` : '/home-services';
  };

  return (
    <div className="container-page pb-16 pt-8">
      <header className="max-w-2xl">
        <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brand-softink">
          Home services
        </p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Help around the house</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          Approved plumbers, electricians, cleaners and movers across Nepal.
        </p>
      </header>

      <form action="/home-services" className="mt-6 flex max-w-xl gap-2">
        {selectedCategory && <input type="hidden" name="category" value={selectedCategory.id} />}
        <label htmlFor="service-q" className="sr-only">Search home services</label>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id="service-q"
            name="q"
            defaultValue={q}
            placeholder="Search by name, service or city"
            className="min-h-[48px] w-full rounded-xl border border-edge bg-surface pl-10 pr-3.5 text-sm text-ink transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>
        <button type="submit" className="inline-flex min-h-[48px] items-center rounded-xl bg-brand px-5 text-sm font-bold text-white transition hover:bg-brand-hover">
          Search
        </button>
      </form>

      {categories.length > 0 && (
        <nav aria-label="Service categories" className="mt-6 flex flex-wrap gap-2">
          <Link
            href={qs({ category: undefined })}
            className={cn(
              'inline-flex min-h-[44px] items-center rounded-full border px-4 text-sm font-semibold transition',
              !selectedCategory ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-ink hover:bg-subtle',
            )}
            aria-current={!selectedCategory ? 'page' : undefined}
          >
            All
          </Link>
          {categories.map((c) => {
            const active = selectedCategory?.id === c.id;
            return (
              <Link
                key={c.id}
                href={qs({ category: c.id })}
                className={cn(
                  'inline-flex min-h-[44px] items-center rounded-full border px-4 text-sm font-semibold transition',
                  active ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-ink hover:bg-subtle',
                )}
                aria-current={active ? 'page' : undefined}
              >
                {c.name}
              </Link>
            );
          })}
        </nav>
      )}

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {result.items.length} {result.items.length === 1 ? 'provider' : 'providers'} found
        {selectedCategory ? ` in ${selectedCategory.name}` : ''}
      </p>

      {result.items.length > 0 ? (
        <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((s) => <ServiceCard key={s.id} s={s} />)}
        </ul>
      ) : (
        <div className="mt-4 rounded-2xl border border-line bg-surface p-8 text-center shadow-card">
          <p className="text-[15px] font-semibold text-ink">No home services found</p>
          <p className="mt-1 text-sm text-muted">
            {q || selectedCategory ? 'Try another category or search term.' : 'Service providers are added regularly.'}
          </p>
          {(q || selectedCategory) && (
            <Link href="/home-services" className="mt-3 inline-flex min-h-[44px] items-center text-sm font-bold text-accent hover:underline">
              Clear filters
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
