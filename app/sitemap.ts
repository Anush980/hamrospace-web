import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/server/config';
import { searchListings } from '@/lib/server/listings';
import { searchHomeServices } from '@/lib/server/homeServices';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const fixed = ['', '/search', '/home-services', '/download', '/for-hosts', '/how-it-works', '/help', '/about', '/contact', '/terms', '/privacy'].map((p) => ({
    url: `${SITE_URL}${p}`, lastModified: now, priority: p === '' ? 1 : 0.6,
  }));
  const listings: MetadataRoute.Sitemap = [];
  try {
    for (let page = 1; page <= 20; page++) {
      const r = await searchListings({ page }, 50, 1500);
      r.items.forEach((l) => listings.push({ url: `${SITE_URL}/listings/${l.id}/${l.slug}`, lastModified: now, priority: 0.8 }));
      if (!r.hasNext || page >= r.totalPages) break;
    }
  } catch {
    /* API down at build: ship the static part */
  }
  const services: MetadataRoute.Sitemap = [];
  try {
    for (let page = 1; page <= 20; page++) {
      const r = await searchHomeServices({ page, pageSize: 50, timeoutMs: 1500 });
      r.items.forEach((s) => services.push({ url: `${SITE_URL}/home-services/${s.id}`, lastModified: now, priority: 0.6 }));
      if (!r.hasNext || page >= r.totalPages) break;
    }
  } catch {
    /* API down at build: ship the static part */
  }
  return [...fixed, ...listings, ...services];
}
