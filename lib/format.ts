import type { PricingType, PropertyType } from './types';

export const NBSP = '\u00A0';
const nf = new Intl.NumberFormat('en-IN');

/** Rs 18,000 and lakh grouping: Rs 1,50,000. */
export function formatRs(n?: number | null): string {
  if (n === undefined || n === null || Number.isNaN(n)) return 'Not set';
  return `Rs${NBSP}${nf.format(Math.round(n))}`;
}

/** Map-pin short form: Rs 800, Rs 18k, Rs 1.5L. */
export function shortRs(n: number): string {
  if (n < 1000) return `Rs${NBSP}${Math.round(n)}`;
  if (n < 100000) return `Rs${NBSP}${trim(n / 1000)}k`;
  return `Rs${NBSP}${trim(n / 100000)}L`;
}
function trim(x: number) {
  return Number.isInteger(x) ? String(x) : x.toFixed(1).replace(/\.0$/, '');
}

export const PRICING_UNIT: Record<PricingType, string> = {
  PER_NIGHT: '/ night',
  PER_WEEK: '/ week',
  PER_MONTH: '/ month',
  PER_HALF_YEAR: '/ 6 months',
  PER_YEAR: '/ year',
};

export const PROPERTY_LABEL: Record<PropertyType, string> = {
  ROOM: 'Room',
  FLAT: 'Flat',
  APARTMENT: 'Apartment',
  HOUSE: 'House',
  SHUTTER: 'Shop',
};

export function enumLabel(v?: string | null): string {
  if (!v) return '';
  const s = v.toLowerCase().replace(/_/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function formatDate(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const date = formatDate(iso);
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${date}, ${time}`;
}

export function distanceLabel(km?: number): string {
  if (km === undefined || km === null || Number.isNaN(km)) return '';
  return `${km.toFixed(1)} km away`;
}

export function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'place'
  );
}

export function truncate(s: string, n: number): string {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + '…';
}

export function initials(name?: string): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || 'U';
}
