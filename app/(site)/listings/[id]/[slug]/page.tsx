import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { Bath, Bed, BedDouble, ChevronRight, Lock, MapPin, Ruler, Users } from 'lucide-react';
import { getListing, getReviews, searchListings } from '@/lib/server/listings';
import { SITE_URL } from '@/lib/server/config';
import { Gallery } from '@/components/listing/Gallery';
import { BookingCard } from '@/components/listing/BookingCard';
import { ApproxMapLazy } from '@/components/listing/ApproxMapLazy';
import { AmenityIcon } from '@/components/listing/AmenityIcon';
import { ReviewList } from '@/components/listing/ReviewList';
import { QaSection } from '@/components/listing/QaSection';
import { SaveButton } from '@/components/listing/SaveButton';
import { ListingCard } from '@/components/listing/ListingCard';
import { Avatar, Notice, Stars, Tag } from '@/components/ui/bits';
import { PURPOSE_LABEL, formatDate, formatRs, truncate } from '@/lib/format';
import type { PublicCard } from '@/lib/types';

export const revalidate = 300;

type P = { params: Promise<{ id: string; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { id } = await params;
  const l = await getListing(id).catch(() => null);
  if (!l) return { title: 'Place not found', robots: { index: false, follow: false } };
  const title = `${l.title} in ${l.area}`;
  const description = truncate(l.description || l.tagline || `${l.listingTypeName} for rent in ${l.area}`, 155);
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
    <div className="rounded-xl border border-line bg-surface px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-muted">
        <Icon className="h-4 w-4" aria-hidden />
        {label}
      </div>
      <p className="tnum mt-1 text-base font-extrabold text-ink">{value}</p>
    </div>
  );
}

export default async function ListingPage({ params }: P) {
  const { id, slug } = await params;
  const [l, reviews] = await Promise.all([getListing(id), getReviews(id)]);
  if (!l) notFound();
  if (slug !== l.slug) permanentRedirect(`/listings/${l.id}/${l.slug}`);

  const desc = l.description.trim();
  const head = desc.length > 420 ? desc.slice(0, 420).replace(/\s+\S*$/, '') : desc;
  const tail = desc.length > 420 ? desc.slice(head.length) : '';
  const am = l.amenities;

  const sameType = await searchListings(
    { page: 1, type: l.listingTypeId, purpose: l.purpose },
    12,
  ).then((r) => r.items).catch(() => [] as PublicCard[]);
  let recommended = sameType.filter((x) => x.id !== l.id).slice(0, 4);
  if (recommended.length < 4) {
    const samePurpose = await searchListings({ page: 1, purpose: l.purpose }, 12)
      .then((r) => r.items)
      .catch(() => [] as PublicCard[]);
    const seen = new Set([l.id, ...recommended.map((x) => x.id)]);
    for (const item of samePurpose) {
      if (recommended.length >= 4) break;
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      recommended.push(item);
    }
  }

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

  const hasFacts = Boolean(l.bedrooms || l.bathrooms || l.maxGuests || l.areaSqFt || l.beds);

  return (
    <div className="container-page pb-28 pt-6 lg:pb-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/" className="hover:text-accent">Home</Link></li>
          <li aria-hidden><ChevronRight className="h-4 w-4" /></li>
          <li><Link href="/search" className="hover:text-accent">Search</Link></li>
          <li aria-hidden><ChevronRight className="h-4 w-4" /></li>
          <li aria-current="page" className="text-body">{l.area}</li>
        </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_350px] lg:items-start">
        <div className="min-w-0">
          <section className="grid gap-6 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:items-start">
            <Gallery images={l.images} title={l.title} />

            <div className="min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {l.verified && <Tag tone="verified">Verified host</Tag>}
                  <Tag>{l.listingTypeName}</Tag>
                  {l.purpose && <Tag>{PURPOSE_LABEL[l.purpose]}</Tag>}
                </div>
                <SaveButton id={l.id} title={l.title} withLabel className="border border-line" />
              </div>

              <h1 className="mt-3 text-[26px] font-extrabold leading-tight tracking-tight sm:text-[32px]">{l.title}</h1>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-body">
                <Stars rating={l.rating} count={l.reviewCount} />
                <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4 text-muted" aria-hidden />{l.area}</span>
              </div>

              {l.tagline && <p className="mt-3 text-[15px] font-semibold leading-relaxed text-body">{l.tagline}</p>}

              {hasFacts && (
                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {l.bedrooms ? <Fact icon={BedDouble} value={l.bedrooms} label={l.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'} /> : null}
                  {l.beds ? <Fact icon={Bed} value={l.beds} label={l.beds === 1 ? 'Bed' : 'Beds'} /> : null}
                  {l.bathrooms ? <Fact icon={Bath} value={l.bathrooms} label={l.bathrooms === 1 ? 'Bathroom' : 'Bathrooms'} /> : null}
                  {l.maxGuests ? <Fact icon={Users} value={l.maxGuests} label={l.maxGuests === 1 ? 'Guest' : 'Guests'} /> : null}
                  {l.areaSqFt ? <Fact icon={Ruler} value={l.areaSqFt} label="Sq ft" /> : null}
                </div>
              )}

              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 shadow-card">
                <Avatar name={l.host.name} url={l.host.photoUrl} size={40} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">Hosted by {l.host.name}</p>
                  <p className="text-xs text-muted">Contact details after booking fee</p>
                </div>
              </div>

              {desc && (
                <a href="#about-h" className="mt-3 inline-flex min-h-[44px] items-center text-sm font-bold text-accent hover:underline">
                  Read full description
                </a>
              )}
            </div>
          </section>

          <div className="mt-10 max-w-3xl space-y-10">
            {desc && (
              <section aria-labelledby="about-h">
                <h2 id="about-h" className="text-[22px] font-bold">About this place</h2>
                <p className="mt-3 whitespace-pre-line text-base leading-[26px]">
                  {head}
                  {tail && <span aria-hidden>…</span>}
                </p>
                {tail && (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm font-bold text-accent">Show more</summary>
                    <p className="mt-2 whitespace-pre-line text-base leading-[26px]">{tail.trimStart()}</p>
                  </details>
                )}
              </section>
            )}

            <section aria-labelledby="good-h">
              <h2 id="good-h" className="text-[22px] font-bold">Good to know</h2>
              <dl className="mt-4 grid gap-x-8 gap-y-3 text-[15px] sm:grid-cols-2">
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

            <QaSection listingId={l.id} hostId={l.host.id} />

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
        </div>

        <aside id="booking" className="lg:sticky lg:top-24 lg:self-start" aria-label="Booking">
          <BookingCard id={l.id} rent={l.rent} deposit={l.deposit} pricingType={l.pricingType} available={l.available} maxGuests={l.maxGuests} availableFrom={l.availableFrom} />
        </aside>
      </div>

      {recommended.length > 0 && (
        <section className="mt-16 border-t border-line pt-10" aria-labelledby="recommended-h">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="recommended-h" className="text-2xl font-extrabold tracking-tight">You may also like</h2>
              <p className="mt-1 text-[15px] text-muted">Other places available on HamroSpace.</p>
            </div>
            <Link href={l.purpose ? `/search?purpose=${l.purpose}` : '/search'} className="min-h-[44px] content-center text-sm font-bold text-accent hover:underline">
              See more
            </Link>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4">
            {recommended.map((item) => (
              <li key={item.id}><ListingCard listing={item} /></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
