import { describe, expect, it } from 'vitest';
import { bookingMinDate, nepalDateString, toBookingMoveInInstant } from '../lib/bookingDate';

describe('Nepal booking dates', () => {
  it('sends midnight in Nepal with an explicit +05:45 offset', () => {
    expect(toBookingMoveInInstant('2026-12-04')).toBe('2026-12-04T00:00:00+05:45');
    expect(new Date(toBookingMoveInInstant('2026-12-04')).toISOString()).toBe('2026-12-03T18:15:00.000Z');
  });

  it('decides today/tomorrow in Nepal time rather than the browser timezone', () => {
    const instant = new Date('2026-12-04T18:30:00Z');
    expect(nepalDateString(instant)).toBe('2026-12-05');
    expect(bookingMinDate(undefined, instant)).toBe('2026-12-06');
  });

  it('uses the available-from date in Nepal time when it is later than tomorrow', () => {
    expect(bookingMinDate('2027-01-10T20:00:00Z', new Date('2026-12-04T10:00:00Z'))).toBe('2027-01-11');
  });

  it('ignores an invalid available-from value', () => {
    expect(bookingMinDate('not-a-date', new Date('2026-12-04T10:00:00Z'))).toBe('2026-12-05');
  });
});
