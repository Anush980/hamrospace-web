import 'server-only';
import { apiGet } from './api';
import { toCard, toPublicListing, toReview } from './mappers';
import { ApiError } from '../errors';
import { PAGE_SIZE, type SearchState } from '../search';
import type {
  Amenity, ListingTypeInfo, PageResult, PublicCard, PublicListing, PublicReview, RawListingDetail, RawListingSummary,
} from '../types';

interface RawPage<T> {
  content?: T[];
  page?: number;
  totalElements?: number;
  totalPages?: number;
  hasNext?: boolean;
}

function filterQuery(s: Partial<SearchState>) {
  const hasPoint = s.lat !== undefined && s.lng !== undefined;
  return {
    // With a chosen place, `q` is only the label; the centre + radius do the searching.
    keyword: hasPoint ? undefined : s.q,
    latitude: s.lat,
    longitude: s.lng,
    radiusKm: hasPoint ? s.radius : undefined,
    listingTypeId: s.type,
    purpose: s.purpose,
    minPrice: s.min,
    maxPrice: s.max,
    verifiedOnly: s.verified ? true : undefined,
    amenityIds: s.amenities,
  };
}

const isLive = (c: PublicCard) => c.available;

export async function searchListings(s: Partial<SearchState>, pageSize = PAGE_SIZE, timeoutMs?: number): Promise<PageResult<PublicCard>> {
  const page = Math.max(s.page ?? 1, 1);
  const paging = { pageNumber: page - 1, pageSize };
  const hasPoint = s.lat !== undefined && s.lng !== undefined;

  // With a search centre, the recommendations endpoint returns distanceKm, nearest first.
  if (hasPoint) {
    try {
      const raw = await apiGet<RawPage<{ listing: RawListingSummary; distanceKm?: number }>>(
        '/v1/recommendations/home',
        { mode: 'nearest', ...filterQuery(s), ...paging },
        120,
        timeoutMs,
      );
      const items = (raw.content ?? []).map((r) => toCard(r.listing, r.distanceKm)).filter(isLive);
      return {
        items,
        page,
        totalElements: raw.totalElements ?? items.length,
        totalPages: raw.totalPages ?? 1,
        hasNext: Boolean(raw.hasNext),
      };
    } catch (e) {
      if (e instanceof ApiError && e.status === 0) throw e;
      // Fall through to the plain search when the endpoint is not public or not available.
    }
  }

  const raw = await apiGet<RawPage<RawListingSummary>>('/v1/listings', { ...filterQuery(s), ...paging }, 120, timeoutMs);
  const items = (raw.content ?? []).map((l) => toCard(l)).filter(isLive);
  return {
    items,
    page,
    totalElements: raw.totalElements ?? items.length,
    totalPages: raw.totalPages ?? 1,
    hasNext: Boolean(raw.hasNext),
  };
}

export async function getRecentListings(pageSize = 8, timeoutMs?: number): Promise<PublicCard[]> {
  try {
    const raw = await apiGet<RawPage<RawListingSummary>>(
      '/v1/listings',
      { pageNumber: 0, pageSize, sortBy: 'createdAt', sortDirection: 'desc' },
      120,
      timeoutMs,
    );
    return (raw.content ?? []).map((l) => toCard(l)).filter(isLive);
  } catch {
    return [];
  }
}

export async function getListing(id: string): Promise<PublicListing | null> {
  try {
    const raw = await apiGet<RawListingDetail>(`/v1/listings/${encodeURIComponent(id)}`, undefined, 300);
    if (!raw || (raw.status && raw.status !== 'ACTIVE')) return null;
    return toPublicListing(raw);
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) return null;
    throw e;
  }
}

export async function getReviews(id: string): Promise<PublicReview[]> {
  try {
    const raw = await apiGet<RawPage<Parameters<typeof toReview>[0]>>(
      `/v1/reviews/listing/${encodeURIComponent(id)}`,
      { pageNumber: 0, pageSize: 50 },
      300,
    );
    return (raw.content ?? []).filter((r) => !r.hidden).map(toReview);
  } catch {
    return [];
  }
}

export async function getListingTypes(): Promise<ListingTypeInfo[]> {
  try {
    const raw = await apiGet<ListingTypeInfo[]>('/v1/listing-types', undefined, 3600);
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export async function getAmenities(): Promise<Amenity[]> {
  try {
    const raw = await apiGet<Amenity[] | RawPage<Amenity>>('/v1/amenities', undefined, 3600);
    const list = Array.isArray(raw) ? raw : raw.content ?? [];
    return list.filter((a) => a.active !== false);
  } catch {
    return [];
  }
}
