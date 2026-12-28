import type { ListingPurpose } from './types';

export const PAGE_SIZE = 12;
export const RADIUS_PRESETS = [1, 3, 5, 10, 25] as const;
const PURPOSES: ListingPurpose[] = ['FOR_RENT', 'FOR_SALE'];
const UUID_RE = /^[0-9a-fA-F-]{36}$/;

export interface SearchState {
  q?: string;
  lat?: number;
  lng?: number;
  radius: number;
  type?: string;
  purpose?: ListingPurpose;
  min?: number;
  max?: number;
  verified: boolean;
  amenities: string[];
  page: number;
}

type Raw = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v: string | string[] | undefined): number | undefined => {
  const s = first(v);
  if (s === undefined || s === '') return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
};

export function parseSearch(sp: Raw): SearchState {
  const lat = num(sp.lat);
  const lng = num(sp.lng);
  const hasPoint = lat !== undefined && lng !== undefined && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  const typeRaw = (first(sp.type) ?? '').trim();
  const type = UUID_RE.test(typeRaw) ? typeRaw : undefined;
  const purposeRaw = first(sp.purpose) as ListingPurpose | undefined;
  const amenitiesRaw = first(sp.amenities);
  return {
    q: first(sp.q)?.trim() || undefined,
    lat: hasPoint ? lat : undefined,
    lng: hasPoint ? lng : undefined,
    radius: Math.min(Math.max(num(sp.radius) ?? 5, 1), 100),
    type,
    purpose: purposeRaw && PURPOSES.includes(purposeRaw) ? purposeRaw : undefined,
    min: num(sp.min),
    max: num(sp.max),
    verified: first(sp.verified) === '1',
    amenities: amenitiesRaw ? amenitiesRaw.split(',').filter(Boolean) : [],
    page: Math.max(Math.floor(num(sp.page) ?? 1), 1),
  };
}

export function toSearchParams(s: Partial<SearchState>): URLSearchParams {
  const sp = new URLSearchParams();
  if (s.q) sp.set('q', s.q);
  if (s.lat !== undefined && s.lng !== undefined) {
    sp.set('lat', s.lat.toFixed(5));
    sp.set('lng', s.lng.toFixed(5));
    sp.set('radius', String(s.radius ?? 5));
  }
  if (s.type) sp.set('type', s.type);
  if (s.purpose) sp.set('purpose', s.purpose);
  if (s.min !== undefined) sp.set('min', String(s.min));
  if (s.max !== undefined) sp.set('max', String(s.max));
  if (s.verified) sp.set('verified', '1');
  if (s.amenities && s.amenities.length) sp.set('amenities', s.amenities.join(','));
  if (s.page && s.page > 1) sp.set('page', String(s.page));
  return sp;
}

export function hasFilters(s: SearchState): boolean {
  return Boolean(
    s.q || s.lat !== undefined || s.type || s.purpose || s.min !== undefined || s.max !== undefined || s.verified || s.amenities.length || s.page > 1,
  );
}

export interface StoredLocation {
  label: string;
  lat: number;
  lng: number;
}

export const DEFAULT_CENTRE: StoredLocation = { label: 'Kathmandu', lat: 27.7172, lng: 85.324 };

export const QUICK_PLACES: StoredLocation[] = [
  { label: 'Kathmandu', lat: 27.7172, lng: 85.324 },
  { label: 'Lalitpur', lat: 27.6588, lng: 85.3247 },
  { label: 'Bhaktapur', lat: 27.671, lng: 85.4298 },
  { label: 'Pokhara', lat: 28.2096, lng: 83.9856 },
  { label: 'Biratnagar', lat: 26.4525, lng: 87.2718 },
  { label: 'Bharatpur', lat: 27.6833, lng: 84.4333 },
  { label: 'Butwal', lat: 27.7006, lng: 83.4483 },
  { label: 'Dharan', lat: 26.8065, lng: 87.2846 },
];
