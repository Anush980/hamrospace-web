import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { Bath, BedDouble, ChevronRight, Lock, MapPin, Ruler, Users, Bed } from 'lucide-react';
import { getListing, getReviews } from '@/lib/server/listings';
import { SITE_URL } from '@/lib/server/config';
import { Gallery } from '@/components/listing/Gallery';
import { BookingCard } from '@/components/listing/BookingCard';
import { ApproxMapLazy } from '@/components/listing/ApproxMapLazy';
import { AmenityIcon } from '@/components/listing/AmenityIcon';
import { ReviewList } from '@/components/listing/ReviewList';
import { SaveButton } from '@/components/listing/SaveButton';
import { Avatar, Notice, Stars, Tag } from '@/components/ui/bits';
import { PRICING_UNIT, PROPERTY_LABEL, enumLabel, formatDate, formatRs, truncate } from '@/lib/format';

export const revalidate = 300;

type P = { params: Promise<{ id: string; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { id } = await params;
  const l = await getListing(id).catch(() => null);
  if (!l) return { title: 'Place not found', robots: { index: false, follow: false } };
  const title = `${l.title} in ${l.area}`;
  const description = truncate(l.description || l.tagline || `${PROPERTY_LABEL[l.propertyType]} for rent in ${l.area}`, 155);
  return {
    title,
    description,
    alternates: { canonical: `/listings/${l.id}/${l.slug}` },
    openGraph: {
      title: `${title} | HamroSpace`,
      description,
      images: l.coverImageUrl ? [{ url: l.coverImageUrl, width: 1200, height: 630, alt: l.title }] : undefined,
    },
  };
}

function Fact({ icon: Icon, value, label }: { icon: typeof Bed; value: string | number; label: string }) {
  return (
    <div className="rounded-control border border-line p-4">
      <Icon className="h-5 w-5 text-muted" aria-hidden />
      <p className="tnum mt-2 text-lg font-extrabold text-ink">{value}</p>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

export default async function ListingPage({ params }: P) {
  const { id, slug } = await params;
  const l = await getListing(id);
  if (!l) notFound();
  if (slug !== l.slug) permanentRedirect(`/listings/${l.id}/${l.slug}`);
  const reviews = await getReviews(l.id);

  const desc = l.description.trim();
  const head = desc.length > 420 ? desc.slice(0, 420).replace(/\s+\S*$/, '') : desc;
  const tail = desc.length > 420 ? desc.slice(head.length) : '';
  const am = l.amenities;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Accommodation',
    name: l.title,
    description: truncate(desc || l.title, 300),
    url: `${SITE_URL}/listings/${l.id}/${l.slug}`,
    image: l.images.map((i) => i.url),
    address: { '@type': 'PostalAddress', addressLocality: l.area, addressCountry: 'NP' },
    ...(l.bedrooms ? { numberOfBedrooms: l.bedrooms } : {}),
    offers: {
      '@type': 'Offer',
      price: l.rent,
      priceCurrency: 'NPR',
      availability: l.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    ...(l.reviewCount > 0
      ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: l.rating, reviewCount: l.reviewCount } }
      : {}),
    // Deliberately no `geo` and no street address.
  };

  return (
    <div className="container-page pb-28 pt-6 lg:pb-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/" className="hover:text-accent">Home</Link></li>
          <li aria-hidden><ChevronRight className="h-4 w-4" /></li>
          <li><Link href="/search" className="hover:text-accent">Search</Link></li>
          <li aria-hidden><ChevronRight className="h-4 w-4" /></li>
          <li aria-current="page" className="text-body">{l.area}</li>
        </ol>
      </nav>

      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[28px] font-extrabold leading-9 tracking-tight sm:text-4xl sm:leading-[44px]">{l.title}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-body">
            <Stars rating={l.rating} count={l.reviewCount} />
            <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4 text-muted" aria-hidden />{l.area}</span>
          </p>
        </div>
        <SaveButton id={l.id} title={l.title} withLabel className="border border-line" />
      </div>

      <Gallery images={l.images} title={l.title} />

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-10">
          <div className="flex flex-wrap gap-2">
            {l.verified && <Tag tone="verified">Verified host</Tag>}
            <Tag>{PROPERTY_LABEL[l.propertyType]}</Tag>
            {l.roomType && <Tag>{enumLabel(l.roomType)}</Tag>}
          </div>

          {(l.bedrooms || l.bathrooms || l.maxGuests || l.areaSqFt || l.beds) ? (
            <section aria-label="Key facts" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
              {l.bedrooms ? <Fact icon={BedDouble} value={l.bedrooms} label={l.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'} /> : null}
              {l.beds ? <Fact icon={Bed} value={l.beds} label={l.beds === 1 ? 'Bed' : 'Beds'} /> : null}
              {l.bathrooms ? <Fact icon={Bath} value={l.bathrooms} label={l.bathrooms === 1 ? 'Bathroom' : 'Bathrooms'} /> : null}
              {l.maxGuests ? <Fact icon={Users} value={l.maxGuests} label={l.maxGuests === 1 ? 'Guest' : 'Guests'} /> : null}
              {l.areaSqFt ? <Fact icon={Ruler} value={l.areaSqFt} label="sq ft" /> : null}
            </section>
          ) : null}

          <section aria-labelledby="host-h" className="flex items-center gap-4 rounded-card border border-line p-4">
            <Avatar name={l.host.name} url={l.host.photoUrl} size={52} />
            <div>
              <h2 id="host-h" className="text-base font-bold text-ink">Hosted by {l.host.name}</h2>
              <p className="text-sm text-muted">Contact details are shared after the booking fee is paid.</p>
            </div>
          </section>

          {desc && (
            <section aria-labelledby="about-h">
              <h2 id="about-h" className="text-[22px] font-bold">About this place</h2>
              {l.tagline && <p className="mt-2 font-semibold text-ink">{l.tagline}</p>}
              <p className="mt-3 max-w-prose whitespace-pre-line text-base leading-[26px]">
                {head}
                {tail && <span aria-hidden>…</span>}
              </p>
              {tail && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-sm font-bold text-accent">Show more</summary>
                  <p className="mt-2 max-w-prose whitespace-pre-line text-base leading-[26px]">{tail.trimStart()}</p>
                </details>
              )}
            </section>
          )}

          <section aria-labelledby="good-h">
            <h2 id="good-h" className="text-[22px] font-bold">Good to know</h2>
            <dl className="mt-4 grid gap-x-8 gap-y-3 text-[15px] sm:grid-cols-2">
              {l.roomType && <div className="flex justify-between gap-4 border-b border-line pb-3"><dt>Space</dt><dd className="font-semibold text-ink">{enumLabel(l.roomType)}</dd></div>}
              {l.deposit ? <div className="flex justify-between gap-4 border-b border-line pb-3"><dt>Security deposit</dt><dd className="tnum font-semibold text-ink">{formatRs(l.deposit)}</dd></div> : null}
              {l.availableFrom && <div className="flex justify-between gap-4 border-b border-line pb-3"><dt>Available from</dt><dd className="font-semibold text-ink">{formatDate(l.availableFrom)}</dd></div>}
              {l.minStayMonths ? <div className="flex justify-between gap-4 border-b border-line pb-3"><dt>Minimum stay</dt><dd className="font-semibold text-ink">{l.minStayMonths} {l.minStayMonths === 1 ? 'month' : 'months'}</dd></div> : null}
            </dl>
          </section>

          {am.length > 0 && (
            <section aria-labelledby="amen-h">
              <h2 id="amen-h" className="text-[22px] font-bold">Amenities</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {am.slice(0, 6).map((a) => (
                  <li key={a.id} className="flex items-center gap-3 text-[15px]"><AmenityIcon name={a.name} className="h-5 w-5 text-muted" />{a.name}</li>
                ))}
              </ul>
              {am.length > 6 && (
                <details className="mt-3">
                  <summary className="inline-flex min-h-[44px] cursor-pointer items-center text-sm font-bold text-accent">Show all {am.length} amenities</summary>
                  <ul className="mt-2 grid gap-3 sm:grid-cols-2">
                    {am.slice(6).map((a) => (
                      <li key={a.id} className="flex items-center gap-3 text-[15px]"><AmenityIcon name={a.name} className="h-5 w-5 text-muted" />{a.name}</li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
          )}

          <section aria-labelledby="where-h">
            <h2 id="where-h" className="text-[22px] font-bold">Where you’ll be</h2>
            <p className="mt-1 text-[15px] font-semibold text-ink">{l.area}</p>
            <div className="mt-4">
              {l.approx ? (
                <ApproxMapLazy lat={l.approx.lat} lng={l.approx.lng} radius={l.approx.radius} label={l.area} />
              ) : (
                <Notice icon={<MapPin className="h-[18px] w-[18px]" aria-hidden />}>Map not available for this place yet.</Notice>
              )}
            </div>
            <p className="mt-3 flex items-start gap-2 text-sm text-muted">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              The exact address is shared once your booking is accepted and the booking fee is paid.
            </p>
          </section>

          <section aria-labelledby="rev-h">
            <h2 id="rev-h" className="text-[22px] font-bold">Reviews</h2>
            {reviews.length === 0 ? (
              <p className="mt-2 text-[15px]">No reviews yet. Reviews come from guests who completed a stay.</p>
            ) : (
              <>
                <p className="mt-2"><Stars rating={l.rating} count={l.reviewCount} /></p>
                <div className="mt-2"><ReviewList reviews={reviews} /></div>
              </>
            )}
          </section>

          {l.houseRules.length > 0 && (
            <section aria-labelledby="rules-h">
              <h2 id="rules-h" className="text-[22px] font-bold">House rules</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px]">
                {l.houseRules.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </section>
          )}
        </div>

        <aside id="booking" className="lg:sticky lg:top-24 lg:self-start" aria-label="Booking">
          <BookingCard id={l.id} rent={l.rent} deposit={l.deposit} pricingType={l.pricingType} available={l.available} maxGuests={l.maxGuests} availableFrom={l.availableFrom} />
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-canvas/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-4">
          <p className="leading-tight">
            <span className="tnum text-lg font-extrabold text-ink">{formatRs(l.rent)}</span>
            <span className="block text-xs text-muted">{PRICING_UNIT[l.pricingType]}</span>
          </p>
          <a href="#booking" className="inline-flex min-h-[48px] items-center rounded-btn bg-brand px-7 font-bold text-white hover:bg-brand-hover">Reserve</a>
        </div>
      </div>
    </div>
  );
}
