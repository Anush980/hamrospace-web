import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ChevronRight, MapPin, MessageCircle, Phone, Wrench } from 'lucide-react';
import { getHomeService, searchHomeServices } from '@/lib/server/homeServices';
import { resolveImage } from '@/lib/server/mappers';
import { Img } from '@/components/ui/Img';
import { formatRs } from '@/lib/format';
import { SITE_URL } from '@/lib/server/config';

export const revalidate = 300;

type Props = { params: Promise<{ id: string }> };

function digits(v?: string) {
  return (v || '').replace(/[^\d]/g, '');
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const s = await getHomeService(id);
  if (!s) {
    return { title: 'Home service not found', robots: { index: false, follow: false } };
  }
  const base = s.description || s.servicesOffered || `${s.categoryName} service provider in ${s.city || 'Nepal'}.`;
  const description = base.length > 158 ? `${base.slice(0, 155).trim()}…` : base;
  const title = `${s.name} — ${s.categoryName}`;
  return {
    title,
    description,
    alternates: { canonical: `/home-services/${s.id}` },
    openGraph: {
      title,
      description,
      url: `/home-services/${s.id}`,
      type: 'profile',
      ...(s.photoUrl ? { images: [s.photoUrl] } : {}),
    },
  };
}

export default async function HomeServiceDetailPage({ params }: Props) {
  const { id } = await params;
  const s = await getHomeService(id);
  if (!s) notFound();

  const related = await searchHomeServices({ categoryId: s.categoryId, pageSize: 4 })
    .then((r) => r.items.filter((x) => x.id !== s.id).slice(0, 3))
    .catch(() => []);

  const locationText = [s.address, s.city]
    .filter((v): v is string => Boolean(v && v.trim()))
    .filter((v, i, arr) => arr.findIndex((x) => x.toLowerCase().trim() === v.toLowerCase().trim()) === i)
    .join(', ');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: s.name,
    url: `${SITE_URL}/home-services/${s.id}`,
    description: s.description || s.servicesOffered || `${s.categoryName} services`,
    ...(s.phoneNumber ? { telephone: s.phoneNumber } : {}),
    ...(s.address || s.city
      ? { address: { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: s.city, addressCountry: 'NP' } }
      : {}),
    ...(s.photoUrl ? { image: s.photoUrl } : {}),
    makesOffer: { '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.categoryName } },
  };

  return (
    <div className="container-page pb-16 pt-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/" className="hover:text-accent">Home</Link></li>
          <li aria-hidden><ChevronRight className="h-4 w-4" /></li>
          <li><Link href="/home-services" className="hover:text-accent">Home services</Link></li>
          <li aria-hidden><ChevronRight className="h-4 w-4" /></li>
          <li aria-current="page" className="text-body">{s.name}</li>
        </ol>
      </nav>

      <Link href={`/home-services?category=${s.categoryId}`} className="mb-4 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-accent hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to {s.categoryName}
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
        <div className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
          <div className="relative aspect-[4/3] bg-line">
            <Img src={resolveImage(s.photoUrl)} alt={`${s.name}, ${s.categoryName}`} priority />
          </div>
        </div>

        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-softink">
            <Wrench className="h-3.5 w-3.5" aria-hidden />
            {s.categoryName}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{s.name}</h1>
          {locationText && (
            <p className="mt-2 flex items-center gap-1.5 text-[15px] text-muted">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden />
              {locationText}
            </p>
          )}

          {typeof s.serviceCharge === 'number' && (
            <div className="mt-5 rounded-2xl border border-line bg-surface p-5 shadow-card">
              <p className="text-sm text-muted">Service charge</p>
              <p className="mt-0.5 text-2xl font-extrabold text-ink">{formatRs(s.serviceCharge)}</p>
            </div>
          )}

          {s.description && (
            <section className="mt-6" aria-labelledby="about-h">
              <h2 id="about-h" className="text-lg font-bold">About</h2>
              <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-body">{s.description}</p>
            </section>
          )}

          {s.servicesOffered && (
            <section className="mt-5" aria-labelledby="offers-h">
              <h2 id="offers-h" className="text-lg font-bold">Services offered</h2>
              <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-body">{s.servicesOffered}</p>
            </section>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            {s.phoneNumber && (
              <a
                href={`tel:${digits(s.phoneNumber)}`}
                className="inline-flex min-h-[50px] items-center gap-2 rounded-btn bg-brand px-6 text-base font-bold text-white transition hover:bg-brand-hover"
              >
                <Phone className="h-4 w-4" aria-hidden />
                Call {s.phoneNumber}
              </a>
            )}
            {s.whatsappNumber && (
              <a
                href={`https://wa.me/${digits(s.whatsappNumber)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-btn border border-edge bg-surface px-6 text-base font-bold text-ink transition hover:bg-subtle"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14" aria-labelledby="related-h">
          <h2 id="related-h" className="text-2xl font-extrabold tracking-tight">More {s.categoryName} providers</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/home-services/${r.id}`}
                  className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-card transition hover:border-brand/40"
                >
                  <span className="text-lg font-bold text-ink">{r.name}</span>
                  <span className="mt-1 text-sm text-muted">{r.city || r.address}</span>
                  {typeof r.serviceCharge === 'number' && (
                    <span className="mt-3 text-sm font-bold text-ink">{formatRs(r.serviceCharge)}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
