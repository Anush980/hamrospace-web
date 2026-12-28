import { NextResponse, type NextRequest } from 'next/server';
import { getListing } from '@/lib/server/listings';
import type { PublicCard } from '@/lib/types';

/** Cards for a list of ids (used by the Saved page for guests). Sanitised, no exact location. */
export async function GET(req: NextRequest) {
  const ids = (req.nextUrl.searchParams.get('ids') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^[0-9a-fA-F-]{36}$/.test(s))
    .slice(0, 30);
  const found = await Promise.all(ids.map((id) => getListing(id).catch(() => null)));
  const items: PublicCard[] = found
    .filter((l): l is NonNullable<typeof l> => Boolean(l))
    .map(({ id, slug, title, tagline, rent, pricingType, area, listingTypeId, listingTypeName, purpose, verified, available, rating, reviewCount, coverImageUrl }) => ({
      id, slug, title, tagline, rent, pricingType, area, listingTypeId, listingTypeName, purpose, verified, available, rating, reviewCount, coverImageUrl,
    }));
  return NextResponse.json({ items });
}
