import type { Metadata } from 'next';
import Link from 'next/link';
import {
  BadgeCheck, Building, Building2, EyeOff, Home, MessageSquareText, Store, Wallet, BedDouble, Tag as TagIcon, Users, Wrench,
} from 'lucide-react';
import { getListingTypes, getRecentListings } from '@/lib/server/listings';
import { getHomeRecommendations } from '@/lib/server/recommendations';
import { getHomeServiceCategories, searchHomeServices } from '@/lib/server/homeServices';
import { SITE_URL } from '@/lib/server/config';
import { HeroSearch } from '@/components/search/HeroSearch';
import { ListingCard } from '@/components/listing/ListingCard';
import { HomeRecommendations } from '@/components/home/HomeRecommendations';
import { formatRs } from '@/lib/format';
import { FaqList } from '@/components/layout/FaqList';
import { FAQ, HOW_STEPS } from '@/lib/content';
import type { PublicCard } from '@/lib/types';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'HamroSpace: Rent homes. Shop local.',
  description: 'Rooms, flats, apartments, houses and shop shutters across Nepal, from hosts you can trust.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'HamroSpace: Rent homes. Shop local.',
    description: 'Rooms, flats, apartments, houses and shop shutters across Nepal, from hosts you can trust.',
    url: '/',
  },
};

const TYPE_ICONS: Record<string, typeof Home> = {
  bed: BedDouble,
  room: BedDouble,
  building: Building,
  apartment: Building2,
  flat: Building2,
  house: Home,
  shop: Store,
  store: Store,
  users: Users,
};

function typeIcon(icon?: string) {
  return (icon && TYPE_ICONS[icon.toLowerCase()]) || TagIcon;
}

const TRUST = [
  { icon: BadgeCheck, title: 'Verified places', text: 'Our team reviews every place before it goes live, and marks verified ones with a badge.' },
  { icon: Wallet, title: 'Secure payments', text: 'Pay the booking fee with Khalti or eSewa, not cash in a stranger’s hand.' },
  { icon: EyeOff, title: 'Address privacy', text: 'The exact address stays private until your booking is secured.' },
  { icon: MessageSquareText, title: 'Real reviews', text: 'Reviews come from guests who completed a stay, with photos.' },
];

export default async function HomePage() {
  const [recommendations, recentAll, listingTypes, serviceCategories, homeServices] = await Promise.all([
    getHomeRecommendations({ pageSize: 8 }).then((r) => r.items).catch(() => [] as PublicCard[]),
    getRecentListings(12),
    getListingTypes(),
    getHomeServiceCategories(),
    searchHomeServices({ pageSize: 4 }).then((r) => r.items).catch(() => []),
  ]);
  const recIds = new Set(recommendations.map((l) => l.id));
  const recent = recentAll.filter((l) => !recIds.has(l.id)).slice(0, 4);

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'Organization', name: 'HamroSpace', url: SITE_URL, logo: `${SITE_URL}/favicon.svg` },
    {
      '@context': 'https://schema.org', '@type': 'WebSite', name: 'HamroSpace', url: SITE_URL,
      potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <section className="container-page pb-4 pt-10 lg:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brand-softink">
            Rent homes. Shop local.
          </p>
          <h1 className="mt-5 text-[38px] font-extrabold leading-[46px] tracking-[-0.8px] sm:text-5xl sm:leading-[58px] lg:text-[56px] lg:leading-[64px]">
            Find your space, close to home
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-8">
            Rooms, flats and houses near you, from hosts you can trust.
          </p>
          <div className="mx-auto mt-8 max-w-2xl text-left">
            <HeroSearch listingTypes={listingTypes} />
          </div>
        </div>
      </section>

      {listingTypes.length > 0 && (
        <section className="container-page mt-14" aria-labelledby="types-h">
          <div className="flex items-end justify-between gap-4">
            <h2 id="types-h" className="text-2xl font-extrabold tracking-tight sm:text-[28px]">Browse by property type</h2>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {listingTypes.map((t) => {
              const Icon = typeIcon(t.icon);
              return (
                <li key={t.id}>
                  <Link
                    href={`/search?type=${t.id}`}
                    className="flex min-h-[104px] flex-col items-start justify-between rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:border-brand/40 hover:bg-brand-soft"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-softink">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="mt-3 text-sm font-bold text-ink">{t.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <HomeRecommendations initial={recommendations} />

      <section className="container-page mt-16" aria-labelledby="recent-h">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="recent-h" className="text-2xl font-extrabold tracking-tight sm:text-[28px]">Recently added</h2>
            <p className="mt-1 text-[15px] text-muted">The newest places on HamroSpace.</p>
          </div>
          <Link href="/search" className="min-h-[44px] content-center text-sm font-bold text-accent hover:underline">See all</Link>
        </div>
        {recent.length > 0 ? (
          <ul className="mt-8 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {recent.map((l) => (
              <li key={l.id}><ListingCard listing={l} /></li>
            ))}
          </ul>
        ) : (
          <div className="mt-8 rounded-2xl border border-line bg-surface p-8 text-center shadow-card">
            <p className="text-[15px]">New places are added regularly.</p>
            <Link href="/search" className="mt-3 inline-flex min-h-[44px] items-center text-sm font-bold text-accent hover:underline">Go to search</Link>
          </div>
        )}
      </section>

      {(serviceCategories.length > 0 || homeServices.length > 0) && (
        <section className="container-page mt-24" aria-labelledby="services-h">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="services-h" className="text-2xl font-extrabold tracking-tight sm:text-[28px]">Home services</h2>
              <p className="mt-1 text-[15px] text-muted">Plumbers, electricians, cleaners and movers approved on HamroSpace.</p>
            </div>
            <Link href="/home-services" className="min-h-[44px] content-center text-sm font-bold text-accent hover:underline">Browse all</Link>
          </div>
          {serviceCategories.length > 0 && (
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {serviceCategories.slice(0, 4).map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/home-services?category=${c.id}`}
                    className="flex min-h-[96px] flex-col justify-between rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:border-brand/40 hover:bg-brand-soft"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-softink">
                      <Wrench className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="mt-3 text-sm font-bold text-ink">{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {homeServices.length > 0 && (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {homeServices.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/home-services/${s.id}`}
                    className="flex h-full flex-col rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:border-brand/40"
                  >
                    <span className="text-xs font-bold uppercase tracking-wide text-brand-softink">{s.categoryName}</span>
                    <span className="mt-1 text-base font-bold text-ink">{s.name}</span>
                    <span className="mt-1 line-clamp-1 text-sm text-muted">{s.city || s.address}</span>
                    {typeof s.serviceCharge === 'number' && (
                      <span className="mt-3 text-sm font-bold text-ink">{formatRs(s.serviceCharge)} <span className="font-medium text-muted">service charge</span></span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="container-page mt-24" aria-labelledby="how-h">
        <h2 id="how-h" className="text-2xl font-extrabold tracking-tight sm:text-[28px]">How it works</h2>
        <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-line bg-surface p-6 shadow-card">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-base font-extrabold text-brand-softink">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-page mt-16" aria-labelledby="trust-h">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-2xl border border-line bg-surface p-6 shadow-card">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-softink">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-3 text-base font-bold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page mt-24" aria-labelledby="host-h">
        <div className="relative overflow-hidden rounded-2xl bg-brand px-8 py-10 text-white sm:px-12 sm:py-12">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" aria-hidden />
          <div className="absolute -bottom-20 left-1/4 h-56 w-56 rounded-full bg-black/10" aria-hidden />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <h2 id="host-h" className="text-2xl font-extrabold tracking-tight sm:text-[28px]">Have a place to rent?</h2>
              <p className="mt-2 max-w-lg text-base text-white/85">List it on HamroSpace. You decide who stays.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/for-hosts" className="inline-flex min-h-[52px] items-center justify-center rounded-btn bg-white px-7 text-base font-bold text-brand transition hover:bg-white/90">
                List your place
              </Link>
              <Link href="/how-it-works" className="inline-flex min-h-[52px] items-center justify-center rounded-btn border border-white/40 px-7 text-base font-bold text-white transition hover:bg-white/10">
                Learn how it works
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page mt-24 max-w-3xl" aria-labelledby="faq-h">
        <h2 id="faq-h" className="text-2xl font-extrabold tracking-tight sm:text-[28px]">Common questions</h2>
        <div className="mt-6"><FaqList items={FAQ.slice(0, 6)} /></div>
        <Link href="/help" className="mt-4 inline-flex min-h-[44px] items-center text-sm font-bold text-accent hover:underline">See all questions</Link>
      </section>
    </>
  );
}
