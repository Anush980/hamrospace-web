/**
 * Location privacy (HamroSpace golden rule 3).
 * Public pages show the host's area label and an approximate circle, never the street or exact point.
 * These helpers run on the SERVER only, so exact values never reach the browser or page HTML.
 */

/** Hide the street: keep area-like parts. */
export function publicArea(address: string): string {
  const parts = address.split(',').map((s) => s.trim()).filter(Boolean);
  return parts.length > 2 ? parts.slice(1).join(', ') : address.trim();
}

export function displayArea(area?: string | null, address?: string | null): string {
  return area?.trim() || (address ? publicArea(address) : '') || 'Nepal';
}

function hash(s: string): number {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) & 0x7fffffff;
  return h;
}

/** Stable pseudo-random offset (150 to 400 m) so a listing always appears in the same approximate spot. */
export function fuzzPoint(id: string, lat: number, lng: number): { lat: number; lng: number } {
  const h = hash(id);
  const bearing = ((h % 360) * Math.PI) / 180;
  const meters = 150 + (Math.floor(h / 360) % 250);
  const R = 6371000;
  const d = meters / R;
  const la = (lat * Math.PI) / 180;
  const lo = (lng * Math.PI) / 180;
  const la2 = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(bearing));
  const lo2 =
    lo +
    Math.atan2(Math.sin(bearing) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(la2));
  return { lat: (la2 * 180) / Math.PI, lng: (lo2 * 180) / Math.PI };
}

/** Circle drawn around the fuzzed point; larger than the max offset (400 m). */
export const APPROX_RADIUS_METERS = 600;

export function hasLocation(lat?: number | null, lng?: number | null): boolean {
  if (lat === undefined || lat === null || lng === undefined || lng === null) return false;
  if (Number.isNaN(lat) || Number.isNaN(lng)) return false;
  return !(lat === 0 && lng === 0);
}
