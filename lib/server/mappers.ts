import 'server-only';
import { API_ORIGIN } from './config';
import { APPROX_RADIUS_METERS, displayArea, fuzzPoint, hasLocation } from '../privacy';
import { slugify } from '../format';
import type { PublicCard, PublicListing, PublicReview, RawListingDetail, RawListingSummary } from '../types';

export function resolveImage(url?: string | null): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}

/**
 * Seed images store an absolute URL in `objectKey`, so the storage prefix turns
 * `publicUrl` into `<storage-origin>/<bucket>/https://...`. Prefer the absolute
 * object key, and recover the embedded URL from that malformed value.
 */
function resolveStoredImage(objectKey?: string | null, publicUrl?: string | null): string | null {
  const key = objectKey?.trim();
  if (key && /^https?:\/\//i.test(key)) return key;
  const pub = publicUrl?.trim();
  if (pub) {
    const embedded = pub.slice(1).match(/https?:\/\/\S+/i);
    if (embedded) return embedded[0];
    return resolveImage(pub);
  }
  return resolveImage(key);
}

/** Summary to safe card. Drops `address` entirely and uses the area label. */
export function toCard(s: RawListingSummary, distanceKm?: number): PublicCard {
  return {
    id: s.id,
    slug: s.slug || slugify(s.title || 'place'),
    title: s.title,
    tagline: s.tagline || undefined,
    rent: s.rent,
    pricingType: s.pricingType,
    area: displayArea(s.area, s.address),
    listingTypeId: s.listingType?.id,
    listingTypeName: s.listingType?.name || 'Place',
    purpose: s.purpose,
    specifications: s.specifications,
    verified: Boolean(s.verified),
    available: s.available !== false && s.active !== false,
    rating: s.averageRating ?? 0,
    reviewCount: s.reviewCount ?? 0,
    coverImageUrl: resolveImage(s.coverImageUrl),
    distanceKm: typeof distanceKm === 'number' ? distanceKm : undefined,
  };
}

/** Detail to safe listing. Strips street, exact coordinates and host email. */
export function toPublicListing(d: RawListingDetail): PublicListing {
  const card = toCard(d);
  const images = [...(d.images ?? [])]
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
    .map((i) => ({ url: resolveStoredImage(i.objectKey, i.publicUrl) ?? '', alt: i.altText || d.title }))
    .filter((i) => i.url);
  if (!images.length && card.coverImageUrl) images.push({ url: card.coverImageUrl, alt: d.title });

  let approx: PublicListing['approx'] = null;
  if (hasLocation(d.latitude, d.longitude)) {
    const p = fuzzPoint(d.id, d.latitude as number, d.longitude as number);
    approx = { lat: p.lat, lng: p.lng, radius: APPROX_RADIUS_METERS };
  }

  return {
    ...card,
    coverImageUrl: card.coverImageUrl ?? images[0]?.url ?? null,
    description: d.description ?? '',
    deposit: d.deposit,
    maxGuests: d.maxGuests,
    bedrooms: d.bedrooms,
    beds: d.beds,
    bathrooms: d.bathrooms,
    areaSqFt: d.areaSqFt,
    availableFrom: d.availableFrom,
    minStayMonths: d.minStayMonths,
    houseRules: d.houseRules ?? [],
    images,
    amenities: (d.amenities ?? []).filter((a) => a.active !== false),
    host: { name: d.host?.fullName || 'Host', photoUrl: resolveImage(d.host?.profileImageUrl) },
    approx,
  };
}

export function toReview(r: {
  id?: string; authorName?: string; rating?: number; comment?: string; imageUrls?: string[]; createdAt?: string; hidden?: boolean;
}): PublicReview {
  return {
    id: r.id ?? Math.random().toString(36).slice(2),
    authorName: r.authorName || 'Guest',
    rating: r.rating ?? 0,
    comment: r.comment || undefined,
    imageUrls: (r.imageUrls ?? []).map((u) => resolveImage(u) ?? '').filter(Boolean),
    createdAt: r.createdAt,
  };
}
