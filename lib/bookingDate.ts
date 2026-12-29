/** Nepal is a fixed UTC+05:45 offset with no daylight saving. */
export const NEPAL_OFFSET = '+05:45';
export const NEPAL_TIME_ZONE = 'Asia/Kathmandu';

/** Calendar date (YYYY-MM-DD) as seen in Nepal for a given moment. */
export function nepalDateString(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: NEPAL_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Adds whole calendar days to a YYYY-MM-DD string without timezone drift. */
export function addCalendarDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const utc = new Date(Date.UTC(y, (m ?? 1) - 1, (d ?? 1) + days));
  return `${utc.getUTCFullYear()}-${String(utc.getUTCMonth() + 1).padStart(2, '0')}-${String(utc.getUTCDate()).padStart(2, '0')}`;
}

/**
 * Earliest selectable move-in date in Nepal: tomorrow, or the listing's
 * available-from date (in Nepal time) if that is later.
 */
export function bookingMinDate(availableFrom?: string | null, now: Date = new Date()): string {
  const tomorrow = addCalendarDays(nepalDateString(now), 1);
  if (!availableFrom) return tomorrow;
  const parsed = new Date(availableFrom);
  if (Number.isNaN(parsed.getTime())) return tomorrow;
  const available = nepalDateString(parsed);
  return available > tomorrow ? available : tomorrow;
}

/**
 * Sends the picked calendar day as midnight in Nepal.
 * `2026-12-04` becomes `2026-12-04T00:00:00+05:45` (which is 2026-12-03T18:15:00Z).
 * The backend Instant then maps back to 4 Dec in Asia/Kathmandu without shifting.
 */
export function toBookingMoveInInstant(date: string): string {
  return `${date}T00:00:00${NEPAL_OFFSET}`;
}
