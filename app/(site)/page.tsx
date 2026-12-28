import type { Metadata } from 'next';
import Link from 'next/link';
import { BadgeCheck, Building, Building2, EyeOff, Home, MessageSquareText, Store, Wallet, BedDouble, Tag as TagIcon } from 'lucide-react';
import { getListingTypes, searchListings } from '@/lib/server/listings';
import { STORE_LINKS, SITE_URL } from '@/lib/server/config';
import { HeroSearch } from '@/components/search/HeroSearch';
import { PlacesRail } from '@/components/search/PlacesRail';
import { HeroMap } from '@/components/layout/HeroMap';
import { FaqList } from '@/components/layout/FaqList';
import { StoreButtons } from '@/components/layout/StoreButtons';
import { LogoMark } from '@/components/layout/Logo';
import { ButtonLink } from '@/components/ui/Button';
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
  const [featured, listingTypes] = await Promise.all([
    searchListings({ page: 1 }, 10).then((r) => r.items).catch(() => [] as PublicCard[]),
    getListingTypes(),
  ]);
  const initial = featured;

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

      <section className="container-page grid items-center gap-10 pb-6 pt-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pt-16">
        <div>
          <h1 className="text-[40px] font-extrabold leading-[48px] tracking-[-0.8px] sm:text-5xl sm:leading-[56px] lg:text-[56px] lg:leading-[64px]">
            Find your space, close to home
          </h1>
          <p className="mt-4 max-w-md text-lg leading-8">Rooms, flats and houses near you, from hosts you can trust.</p>
          <div className="mt-8 max-w-xl"><HeroSearch listingTypes={listingTypes} /></div>
        </div>
        <HeroMap />
      </section>

      <section className="container-page mt-14" aria-labelledby="types-h">
        <h2 id="types-h" className="sr-only">Browse by property type</h2>
        {listingTypes.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {listingTypes.map((t) => {
              const Icon = typeIcon(t.icon);
              return (
                <li key={t.id}>
                  <Link href={`/search?type=${t.id}`} className="flex min-h-[88px] flex-col items-start justify-between rounded-card border border-line bg-surface p-4 hover:border-accent hover:bg-brand-soft">
                    <Icon className="h-6 w-6 text-accent" aria-hidden />
                    <span className="font-bold text-ink">{t.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <PlacesRail initial={initial} />

      <section className="container-page mt-24" aria-labelledby="how-h">
        <h2 id="how-h" className="text-[28px] font-extrabold tracking-tight">How it works</h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_STEPS.map((s, i) => (
            <li key={s.title}>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-base font-extrabold text-white">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-24 bg-subtle py-16" aria-labelledby="trust-h">
        <div className="container-page">
          <h2 id="trust-h" className="text-[28px] font-extrabold tracking-tight">Why people choose HamroSpace</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Icon className="h-7 w-7 text-accent" aria-hidden />
                <h3 className="mt-3 text-lg font-bold">{title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-page mt-24" aria-labelledby="host-h">
        <div className="flex flex-col items-start justify-between gap-6 rounded-card border border-line p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 id="host-h" className="text-[28px] font-extrabold tracking-tight">Have a place to rent?</h2>
            <p className="mt-2 text-lg">List it on HamroSpace. You decide who stays.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/for-hosts" size="lg">List your place</ButtonLink>
            <ButtonLink href="/how-it-works" variant="secondary" size="lg">Learn more</ButtonLink>
          </div>
        </div>
      </section>

      <section className="container-page mt-24" aria-labelledby="app-h">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 id="app-h" className="text-[28px] font-extrabold tracking-tight">Take HamroSpace with you</h2>
            <p className="mt-3 max-w-md text-lg">Search nearby, send requests and follow your booking from your phone.</p>
            <StoreButtons links={STORE_LINKS} className="mt-6" />
            <Link href="/download" className="mt-4 inline-flex min-h-[44px] items-center text-sm font-bold text-accent hover:underline">More about the app</Link>
          </div>
          <div className="mx-auto w-[240px] rounded-[36px] border-[6px] border-ink bg-brand p-6 pb-10 pt-14 text-center text-white shadow-pop" aria-hidden>
            <LogoMark className="mx-auto h-20 w-auto" />
            <p className="mt-6 text-2xl font-extrabold">HamroSpace</p>
            <p className="mt-1 text-sm font-semibold opacity-90">Rent homes. Shop local.</p>
            <div className="mx-auto mt-20 h-1 w-24 overflow-hidden rounded-full bg-white/30"><div className="h-full w-1/2 bg-white" /></div>
          </div>
        </div>
      </section>

      <section className="container-page mt-24 max-w-3xl" aria-labelledby="faq-h">
        <h2 id="faq-h" className="text-[28px] font-extrabold tracking-tight">Common questions</h2>
        <div className="mt-6"><FaqList items={FAQ.slice(0, 6)} /></div>
        <Link href="/help" className="mt-4 inline-flex min-h-[44px] items-center text-sm font-bold text-accent hover:underline">See all questions</Link>
      </section>
    </>
  );
}
