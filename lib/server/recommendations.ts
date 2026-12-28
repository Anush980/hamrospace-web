import 'server-only';
import { apiGet } from './api';
import { toCard } from './mappers';
import type { PageResult, PublicCard, RawListingSummary } from '../types';

interface RawRecommended {
  listing: RawListingSummary;
  distanceKm?: number;
}

interface RawPage<T> {
  content?: T[];
  page?: number;
  totalElements?: number;
  totalPages?: number;
  hasNext?: boolean;
}

export async function getHomeRecommendations(opts: {
  mode?: 'best_match' | 'nearest';
  lat?: number;
  lng?: number;
  radiusKm?: number;
  pageSize?: number;
  timeoutMs?: number;
} = {}): Promise<PageResult<PublicCard>> {
  const mode = opts.mode ?? 'best_match';
  const hasPoint = typeof opts.lat === 'number' && typeof opts.lng === 'number';
  const revalidate = hasPoint ? false : 300;
  const raw = await apiGet<RawPage<RawRecommended>>(
    '/v1/recommendations/home',
    {
      mode,
      latitude: hasPoint ? opts.lat : undefined,
      longitude: hasPoint ? opts.lng : undefined,
      radiusKm: hasPoint && opts.radiusKm !== undefined ? opts.radiusKm : undefined,
      pageNumber: 0,
      pageSize: opts.pageSize ?? 8,
    },
    revalidate,
    opts.timeoutMs,
  );
  const items = (raw.content ?? [])
    .map((r) => toCard(r.listing, r.distanceKm))
    .filter((c) => c.available);
  return {
    items,
    page: 1,
    totalElements: raw.totalElements ?? items.length,
    totalPages: raw.totalPages ?? 1,
    hasNext: Boolean(raw.hasNext),
  };
}
